import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const UserContext = createContext();

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const handleAuthStateChange = async (session) => {
            if (!session) {
                if (isMounted) {
                    setUser(null);
                    setLoading(false);
                }
                return;
            }

            try {
                const { data: profile, error } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .maybeSingle();

                if (error) {
                    console.error('Profile fetch error:', error.message);
                    if (isMounted) setUser({ ...session.user, role: 'seller' });
                } else if (!profile) {
                    console.log('No profile found, creating default...');
                    const newProfile = {
                        id: session.user.id,
                        email: session.user.email,
                        full_name: session.user.user_metadata?.full_name || 'User',
                        role: session.user.user_metadata?.role || 'seller' // Use metadata role or default to seller
                    };
                    const { data: created, error: createError } = await supabase
                        .from('profiles')
                        .insert(newProfile)
                        .select()
                        .maybeSingle();

                    if (createError) {
                        console.error('Fallback profile creation failed:', createError.message);
                        if (isMounted) setUser({ ...session.user, role: 'seller' });
                    } else {
                        if (isMounted) setUser({ ...session.user, ...created });
                    }
                } else {
                    if (isMounted) setUser({ ...session.user, ...profile });
                }
            } catch (err) {
                console.error('Auth processing error:', err);
                if (isMounted) setUser(session.user);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        // Initial session check
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (isMounted) handleAuthStateChange(session);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (isMounted) handleAuthStateChange(session);
        });

        return () => {
            isMounted = false;
            subscription.unsubscribe();
        };
    }, []);

    const login = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
    };

    const logout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    };

    const signup = async (email, password, metadata) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: metadata
            }
        });
        if (error) throw error;
        return data;
    };

    const resendVerification = async (email) => {
        const { error } = await supabase.auth.resend({
            type: 'signup',
            email: email,
            options: {
                emailRedirectTo: window.location.origin + '/login'
            }
        });
        if (error) throw error;
    };

    return (
        <UserContext.Provider value={{ user, setUser, login, logout, signup, resendVerification, loading }}>
            {children}
        </UserContext.Provider>
    );
};
