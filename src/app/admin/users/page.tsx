
'use client';

import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { getAllUsers, updateUser } from '@/lib/firebase';
import { UserTable } from './user-table';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';


export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
   const { user, loading: authLoading } = useAuth();
   const router = useRouter();


  const fetchUsers = async () => {
    setLoading(true);
    try {
      const fetchedUsers = await getAllUsers();
      setUsers(fetchedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast({
        title: "Error",
        description: "Failed to fetch users.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Redirect if user is not admin/root
  useEffect(() => {
    if (!authLoading && user) {
      if (user.role !== 'admin' && user.role !== 'root') {
        router.push('/');
      }
    }
  }, [user, authLoading, router]);

  const handleUpdateUser = async (uid: string, data: { role?: string; status?: string }) => {
    try {
      await updateUser(uid, data);
      toast({
        title: "Success",
        description: "User updated successfully.",
      });
      // Refresh user list
      fetchUsers();
    } catch (error) {
       console.error("Error updating user:", error);
       toast({
        title: "Error",
        description: "Failed to update user.",
        variant: "destructive",
      });
    }
  };

  if (authLoading || loading || !user) {
    return <div className="flex-1 space-y-4 p-4 sm:p-8">Loading...</div>
  }

  if (user.role !== 'admin' && user.role !== 'root') {
    return <div className="flex-1 space-y-4 p-4 sm:p-8">Access Denied.</div>
  }

  return (
    <div className="flex-1 space-y-4 p-4 sm:p-8">
       <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">User Management</h2>
          <p className="text-muted-foreground">
            Approve, reject, and assign roles to users.
          </p>
        </div>
      </div>
      <UserTable data={users} onUpdateUser={handleUpdateUser} currentUser={user} />
    </div>
  );
}
