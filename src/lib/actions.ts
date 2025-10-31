'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { scriptSchema, type Script } from '@/lib/types';
import { z } from 'zod';

type ScriptData = Omit<Script, 'id' | 'createdAt' | 'updatedAt'>;

export async function addScript(data: unknown) {
  const parsedData = scriptSchema.safeParse(data);

  if (!parsedData.success) {
    throw new Error('Invalid script data');
  }

  try {
    await addDoc(collection(db, 'scripts'), {
      ...parsedData.data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error adding document: ', error);
    throw new Error('Failed to create script.');
  }
}

export async function updateScript(id: string, data: unknown) {
  const parsedData = scriptSchema.safeParse(data);
  if (!parsedData.success) {
    throw new Error('Invalid script data');
  }

  const scriptRef = doc(db, 'scripts', id);
  try {
    await updateDoc(scriptRef, {
      ...parsedData.data,
      updatedAt: serverTimestamp(),
    });
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error updating document: ', error);
    throw new Error('Failed to update script.');
  }
}

export async function deleteScript(id: string) {
  if (!id) {
    throw new Error('Invalid script ID');
  }

  try {
    await deleteDoc(doc(db, 'scripts', id));
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error deleting document: ', error);
    throw new Error('Failed to delete script.');
  }
}
