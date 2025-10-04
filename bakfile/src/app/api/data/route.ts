import { adminApp } from "@/lib/firebase/admin";
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get('type');

  if (!adminApp) {
    return NextResponse.json({ error: "Firebase Admin not initialized." }, { status: 500 });
  }

  try {
    if (type === 'users') {
      const db = adminApp.firestore();
      const usersCollection = await db.collection('users').get();
      const users = usersCollection.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      return NextResponse.json(users);
    } else if (type === 'employees') {
      const db = adminApp.firestore();
      const employeesCollection = await db.collection('employees').get();
      const employees = employeesCollection.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      return NextResponse.json(employees);
    } else {
      return NextResponse.json({ error: "Invalid type parameter. Use 'users' or 'employees'." }, { status: 400 });
    }
  } catch (error) {
    console.error("Error fetching data:", error);
    return NextResponse.json({ error: "Failed to fetch data." }, { status: 500 });
  }
}