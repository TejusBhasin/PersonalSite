import { useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function PageNotFound() {
    const location = useLocation();
    const pageName = location.pathname.substring(1);

    const { data: authData, isFetched } = useQuery({
        queryKey: ['user'],
        queryFn: async () => {
            try {
                const user = await base44.auth.me();
                return { user, isAuthenticated: true };
            } catch (error) {
                return { user: null, isAuthenticated: false };
            }
        }
    });

    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
            <div className="w-full max-w-lg">
                <p className="eyebrow">Error</p>
                <h1 className="display mt-4 text-[22vw] leading-none sm:text-[9rem]">404</h1>
                <div className="hairline my-6" />
                <h2 className="text-xl font-semibold tracking-tight">Page Not Found</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    The page <span className="font-medium text-foreground">"{pageName}"</span> could not be found.
                </p>

                {isFetched && authData?.isAuthenticated && authData.user?.role === 'admin' && (
                    <div className="mt-8 rounded-sm border border-border bg-card p-4">
                        <p className="eyebrow">Admin note</p>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                            This page has not been built yet. Ask for it in the chat to add it.
                        </p>
                    </div>
                )}

                <div className="mt-8">
                    <button
                        type="button"
                        onClick={() => { window.location.href = '/'; }}
                        className="pill"
                    >
                        Go home
                    </button>
                </div>
            </div>
        </div>
    );
}