import { adminApp } from './firebase/admin';
import type { Employee, LeaveRequest, LeavePolicy, Holiday, ConductTopic, SystemUser } from './types';

// This guard prevents the code from running in the edge runtime
if (typeof process !== "undefined" && process.env.NEXT_RUNTIME === 'edge') {
  throw new Error("data-access.ts should not be imported in edge runtime");
}

const db = adminApp.firestore();

// --- Firestore Collection Names ---
const EMPLOYEES_COLLECTION = 'employees';
const LEAVE_REQUESTS_COLLECTION = 'leave-requests';
const ADMINS_DOCUMENT = 'settings/admins'; // Storing admins in a single document
const LEAVE_POLICY_DOCUMENT = 'settings/leave-policy';
const HOLIDAYS_COLLECTION = 'holidays';
const CONDUCT_TOPICS_COLLECTION = 'conduct-topics';
const USERS_COLLECTION = 'users';


async function getCollection<T>(collectionName: string): Promise<T[]> {
    try {
        const snapshot = await db.collection(collectionName).get();
        if (snapshot.empty) {
            console.log(`No documents found in ${collectionName} collection.`);
            return [];
        }
        return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as T);
    } catch (error) {
        console.error(`Error getting collection ${collectionName}:`, error);
        return [];
    }
}

async function getDocument<T>(docPath: string): Promise<T | null> {
    try {
        const docRef = await db.doc(docPath).get();
        if (!docRef.exists) {
            console.log(`Document not found at ${docPath}.`);
            return null;
        }
        return docRef.data() as T;
    } catch (error) {
        console.error(`Error getting document ${docPath}:`, error);
        return null;
    }
}

async function writeDocument<T>(docPath: string, data: T): Promise<void> {
    try {
        await db.doc(docPath).set(data as any);
    } catch (error) {
        console.error(`Error writing document to ${docPath}:`, error);
    }
}


// --- Raw Data Getters ---

export async function getEmployeesRaw(): Promise<Omit<Employee, 'workDuration' | 'workDurationInYears'>[]> {
 try {
 const response = await fetch('/api/data?type=employees');
 if (!response.ok) {
 throw new Error(`HTTP error! status: ${response.status}`);
 }
 return await response.json();
 } catch (error) {
 console.error('Error fetching employees:', error);
 return [];
 }
}

export async function getLeaveRequestsRaw(): Promise<LeaveRequest[]> {
    const snapshot = await db.collection(LEAVE_REQUESTS_COLLECTION).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LeaveRequest));
}

export async function getAdminsRaw(): Promise<string[]> {
    const adminDoc = await getDocument<{ emails: string[] }>(ADMINS_DOCUMENT);
    return adminDoc?.emails || [];
}

export async function getLeavePolicyRaw(): Promise<LeavePolicy> {
    const policyDoc = await getDocument<LeavePolicy>(LEAVE_POLICY_DOCUMENT);
    return policyDoc || { staff: {}, manager: {}, default: 12 };
}

export async function getHolidaysRaw(): Promise<Holiday[]> {
    return getCollection<Holiday>(HOLIDAYS_COLLECTION);
}

export async function getConductTopicsRaw(): Promise<ConductTopic[]> {
     const snapshot = await db.collection(CONDUCT_TOPICS_COLLECTION).orderBy('title').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ConductTopic));
}

export async function getUsersRaw(): Promise<SystemUser[]> {
 try {
    const response = await fetch('/api/data?type=users');
 if (!response.ok) {
 throw new Error(`HTTP error! status: ${response.status}`);
 }
 return await response.json();
 } catch (error) {
 console.error('Error fetching users:', error);
    return [];
  }
}


// --- Data Writers ---

export async function addLeaveRequestRaw(data: Omit<LeaveRequest, 'id'>): Promise<string> {
    const docRef = await db.collection(LEAVE_REQUESTS_COLLECTION).add(data);
    return docRef.id;
}

export async function updateLeaveRequestRaw(id: string, data: Partial<LeaveRequest>): Promise<void> {
    await db.collection(LEAVE_REQUESTS_COLLECTION).doc(id).update(data);
}

export async function deleteLeaveRequestRaw(id: string): Promise<void> {
    await db.collection(LEAVE_REQUESTS_COLLECTION).doc(id).delete();
}

export async function writeEmployeeRaw(id: number, data: Partial<Employee>): Promise<void> {
    // Firestore uses string IDs, so we query by the numeric id field
    const querySnapshot = await db.collection(EMPLOYEES_COLLECTION).where('id', '==', id).limit(1).get();
    if (!querySnapshot.empty) {
        const docId = querySnapshot.docs[0].id;
        await db.collection(EMPLOYEES_COLLECTION).doc(docId).update(data);
    } else {
        // If not found, create a new one (less ideal, but safe)
        await db.collection(EMPLOYEES_COLLECTION).add(data);
    }
}

export async function addEmployeeRaw(data: Omit<Employee, 'workDuration' | 'workDurationInYears'>): Promise<void> {
    await db.collection(EMPLOYEES_COLLECTION).add(data);
}


export async function writeAdmins(data: string[]): Promise<void> {
    await writeDocument(ADMINS_DOCUMENT, { emails: data });
}

export async function writeLeavePolicy(data: LeavePolicy): Promise<void> {
    await writeDocument(LEAVE_POLICY_DOCUMENT, data);
}

export async function writeConductTopics(data: ConductTopic[]): Promise<void> {
    const batch = db.batch();
    const snapshot = await db.collection(CONDUCT_TOPICS_COLLECTION).get();
    // Delete existing topics first
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    // Add new ones
    data.forEach(topic => {
        const { id, ...topicData } = topic;
        const docRef = db.collection(CONDUCT_TOPICS_COLLECTION).doc(id);
        batch.set(docRef, topicData);
    });
    await batch.commit();
}

export async function writeUserRaw(email: string, data: Omit<SystemUser, 'email'>): Promise<void> {
    await db.collection(USERS_COLLECTION).doc(email).set(data);
}

export async function deleteUserRaw(email: string): Promise<void> {
    await db.collection(USERS_COLLECTION).doc(email).delete();
}

export async function getEmployeeByEmail(email: string): Promise<(Omit<Employee, 'workDuration' | 'workDurationInYears'> & {docId: string}) | null> {
    const querySnapshot = await db.collection(EMPLOYEES_COLLECTION).where('email', '==', email.toLowerCase()).limit(1).get();
    if (querySnapshot.empty) {
        return null;
    }
    const doc = querySnapshot.docs[0];
    return { ...doc.data() as Omit<Employee, 'workDuration' | 'workDurationInYears'>, docId: doc.id };
}

export async function updateEmployeeByDocId(docId: string, data: Partial<Employee>): Promise<void> {
    await db.collection(EMPLOYEES_COLLECTION).doc(docId).update(data);
}

    