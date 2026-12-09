import React from 'react';

const UserNotRegisteredError = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
      <div className="w-full max-w-md rounded-sm border border-border bg-card p-8">
        <p className="eyebrow">Access restricted</p>
        <h1 className="display mt-4 text-4xl">Not registered</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          You are not registered to use this application. Ask the app administrator to grant you access.
        </p>
        <div className="mt-6 border-t border-border pt-5 text-[13px] leading-relaxed text-muted-foreground">
          <p className="text-foreground">If you believe this is an error:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Check that you are signed in with the right account</li>
            <li>Contact the app administrator for access</li>
            <li>Sign out and back in</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default UserNotRegisteredError;