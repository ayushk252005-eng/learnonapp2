import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import StudentProfile from '../components/student/StudentProfile';

export default function MyProfile() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        if (isMounted) {
          setUser(currentUser);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    
    fetchUser();
    
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          My Profile
        </h1>
        <p className="text-gray-600 mt-1">View and update your information</p>
      </div>

      {user && <StudentProfile user={user} />}
    </div>
  );
}