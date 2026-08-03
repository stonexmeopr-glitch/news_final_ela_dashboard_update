import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  User
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  collection,
  query,
  where,
  onSnapshot,
  getDocFromServer,
  getDocs,
  runTransaction
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";
import { Article } from "../types";

export interface DevPollItem {
  id: string;
  category: string;
  badge: string;
  question: string;
  totalVotes: number;
  options: { id: string; text: string; votes: number }[];
  userVotedOptionId?: string;
}

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
    },
    operationType,
    path
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Test Connection on init
async function testConnection() {
  try {
    await getDocFromServer(doc(db, "_connection_test", "ping"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

// Save or update article in Firestore
export async function saveArticleToFirestore(userId: string, article: Article) {
  const path = `saved_articles/${userId}_${article.id}`;
  try {
    await setDoc(doc(db, "saved_articles", `${userId}_${article.id}`), {
      id: `${userId}_${article.id}`,
      articleId: article.id,
      userId: userId,
      title: article.title,
      publisher: article.publisher || "News",
      summary: article.summary || "",
      category: article.category || "All",
      imageUrl: article.imageUrl || "",
      readTime: article.readTime || "3 min",
      publishedAt: article.publishedAt || "Recently",
      savedAt: new Date().toISOString(),
      isBookmarked: true,
      cardType: article.cardType || "article",
      likesCount: article.likesCount || 0
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Remove saved article from Firestore
export async function removeArticleFromFirestore(userId: string, articleId: string) {
  const docId = `${userId}_${articleId}`;
  const path = `saved_articles/${docId}`;
  try {
    await deleteDoc(doc(db, "saved_articles", docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Listen to saved articles for user
export function subscribeSavedArticles(
  userId: string,
  onSuccess: (savedArticleIds: string[], fullArticles?: Partial<Article>[]) => void,
  onError?: (err: any) => void
) {
  const path = "saved_articles";
  const q = query(collection(db, "saved_articles"), where("userId", "==", userId));
  
  return onSnapshot(
    q,
    (snapshot) => {
      const ids: string[] = [];
      const items: Partial<Article>[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.articleId) {
          ids.push(data.articleId);
          items.push({
            id: data.articleId,
            title: data.title,
            publisher: data.publisher,
            summary: data.summary,
            category: data.category,
            imageUrl: data.imageUrl,
            readTime: data.readTime,
            publishedAt: data.publishedAt,
            isBookmarked: true,
            cardType: data.cardType,
            likesCount: data.likesCount
          });
        }
      });
      onSuccess(ids, items);
    },
    (error) => {
      console.warn("Firestore snapshot listener error:", error);
      if (onError) onError(error);
    }
  );
}

// --- LIVE POLLS FIRESTORE DATA-SYNC BRIDGE ---

// Save or update poll in Firestore
export async function savePollToFirestore(poll: DevPollItem) {
  const path = `polls/${poll.id}`;
  try {
    await setDoc(doc(db, "polls", poll.id), {
      id: poll.id,
      category: poll.category || "Mollywood",
      badge: poll.badge || "Live Vote",
      question: poll.question,
      totalVotes: poll.totalVotes || 0,
      options: poll.options || [],
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Delete poll from Firestore
export async function deletePollFromFirestore(pollId: string) {
  const path = `polls/${pollId}`;
  try {
    await deleteDoc(doc(db, "polls", pollId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Real-time listener for live polls
export function subscribePolls(
  onSuccess: (polls: DevPollItem[]) => void,
  onError?: (err: any) => void
) {
  const path = "polls";
  const pollsCol = collection(db, "polls");

  return onSnapshot(
    pollsCol,
    (snapshot) => {
      const items: DevPollItem[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.question && data.options) {
          items.push({
            id: docSnap.id,
            category: data.category || "Mollywood",
            badge: data.badge || "Live Vote",
            question: data.question,
            totalVotes: data.totalVotes || 0,
            options: Array.isArray(data.options) ? data.options : []
          });
        }
      });
      onSuccess(items);
    },
    (error) => {
      console.warn("Polls Firestore snapshot listener error:", error);
      if (onError) onError(error);
    }
  );
}

// Record a vote in Firestore with atomic transaction
export async function voteOnPollInFirestore(
  pollId: string,
  optionId: string,
  userId: string,
  previousOptionId?: string
) {
  const pollRef = doc(db, "polls", pollId);
  const voteRef = doc(db, "poll_votes", `${userId}_${pollId}`);

  try {
    await runTransaction(db, async (transaction) => {
      const pollDoc = await transaction.get(pollRef);
      if (!pollDoc.exists()) {
        throw new Error("Poll does not exist.");
      }

      const data = pollDoc.data();
      const options: { id: string; text: string; votes: number }[] = data.options || [];
      let totalVotes = data.totalVotes || 0;

      const updatedOptions = options.map((opt) => {
        if (opt.id === optionId) {
          return { ...opt, votes: opt.votes + 1 };
        }
        if (previousOptionId && opt.id === previousOptionId) {
          return { ...opt, votes: Math.max(0, opt.votes - 1) };
        }
        return opt;
      });

      if (!previousOptionId) {
        totalVotes += 1;
      }

      transaction.update(pollRef, {
        options: updatedOptions,
        totalVotes: totalVotes,
        updatedAt: new Date().toISOString()
      });

      transaction.set(voteRef, {
        id: `${userId}_${pollId}`,
        pollId,
        userId,
        optionId,
        votedAt: new Date().toISOString()
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `polls/${pollId}`);
  }
}

// Subscribe to user's poll votes to restore selected state
export function subscribeUserPollVotes(
  userId: string,
  onSuccess: (userVotesMap: Record<string, string>) => void
) {
  const q = query(collection(db, "poll_votes"), where("userId", "==", userId));
  return onSnapshot(
    q,
    (snapshot) => {
      const votesMap: Record<string, string> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.pollId && data.optionId) {
          votesMap[data.pollId] = data.optionId;
        }
      });
      onSuccess(votesMap);
    },
    (error) => {
      console.warn("User poll votes snapshot error:", error);
    }
  );
}

// Seed initial polls if collection is empty
export async function seedInitialPollsIfEmpty(initialPolls: DevPollItem[]) {
  try {
    const snap = await getDocs(collection(db, "polls"));
    if (snap.empty) {
      for (const p of initialPolls) {
        await savePollToFirestore(p);
      }
    }
  } catch (e) {
    console.warn("Could not seed initial polls:", e);
  }
}

export {
  app,
  auth,
  db,
  googleProvider,
  signInWithPopup,
  firebaseSignOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  doc,
  setDoc,
  getDoc
};
export type { User };

