'use client';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';
import type { Script } from '@/lib/types';

export function useScripts() {
  const [scripts, setScripts] = useState<Script[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'scripts'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const scriptsData: Script[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          scriptsData.push({
            id: doc.id,
            ...data,
            // Convert Firestore Timestamps to JS Date objects
            createdAt: (data.createdAt as Timestamp)?.toDate(),
            updatedAt: (data.updatedAt as Timestamp)?.toDate(),
          } as Script);
        });
        setScripts(scriptsData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching scripts: ', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return { scripts, loading };
}
