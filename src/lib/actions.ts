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

// This function takes a data object and removes any keys where the value is undefined.
// Firestore does not store 'undefined' values, so this is a clean way to handle optional fields.
function removeUndefinedFields(data: Record<string, any>) {
    const cleanedData: Record<string, any> = {};
    for (const key in data) {
        if (data[key] !== undefined) {
            cleanedData[key] = data[key];
        }
    }
    return cleanedData;
}


export async function addScript(data: unknown) {
  const parsedData = scriptSchema.safeParse(data);

  if (!parsedData.success) {
    // Log the detailed validation error for debugging on the server
    console.error('Validation Error:', parsedData.error.flatten());
    throw new Error('Invalid script data');
  }
  
  const cleanedData = removeUndefinedFields(parsedData.data);

  try {
    await addDoc(collection(db, 'scripts'), {
      ...cleanedData,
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
    // Log the detailed validation error for debugging on the server
    console.error('Validation Error:', parsedData.error.flatten());
    throw new Error('Invalid script data');
  }
  
  const cleanedData = removeUndefinedFields(parsedData.data);

  const scriptRef = doc(db, 'scripts', id);
  try {
    await updateDoc(scriptRef, {
      ...cleanedData,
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
