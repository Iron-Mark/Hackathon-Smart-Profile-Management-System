import { useEffect, useState } from 'react';
import {
  OrganizationSwitcher,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser,
} from '@clerk/react';
import { useNavigate } from 'react-router-dom';
import { Building2, KeyRound, UserPlus } from 'lucide-react';
import { isClerkEnabled } from '@/client/clerkConfig';
import { getClerkDemoIdentity } from '@/client/clerkDemoIdentity';
import { syncClerkDemoUser } from '@/client/demoBackend';
import { Button } from '@/components/ui/button';

interface ClerkAuthPanelProps {
  mode: 'login' | 'register';
}

export function ClerkAuthPanel({ mode }: ClerkAuthPanelProps) {
  if (!isClerkEnabled) {
    return null;
  }

  return <EnabledClerkAuthPanel mode={mode} />;
}

function EnabledClerkAuthPanel({ mode }: ClerkAuthPanelProps) {
  const { isLoaded, isSignedIn, user } = useUser();
  const [syncMessage, setSyncMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const identity = getClerkDemoIdentity(user);
    if (!identity) {
      setSyncMessage('Clerk sign-in succeeded, but no email address was available for the local demo profile.');
      return;
    }

    let cancelled = false;
    setSyncMessage('Preparing your browser-local faculty demo profile...');

    syncClerkDemoUser(identity).then(({ error }) => {
      if (cancelled) return;

      if (error) {
        setSyncMessage(error.message);
        return;
      }

      navigate('/faculty/dashboard', { replace: true });
    });

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, navigate, user]);

  const primaryLabel = mode === 'login' ? 'Continue with Clerk' : 'Sign up with Clerk';

  return (
    <section
      aria-label='Clerk showcase authentication'
      className='rounded-lg border border-primary/30 bg-primary/10 p-4 text-sm text-foreground'
    >
      <div className='space-y-3'>
        <div>
          <p className='font-semibold text-foreground'>Optional Clerk showcase auth</p>
          <p className='mt-1 text-xs leading-5 text-muted-foreground'>
            Clerk can sign you in, then this demo creates a local faculty profile in your browser.
          </p>
        </div>

        <Show when='signed-out'>
          <div className='grid gap-2 sm:grid-cols-2'>
            <SignInButton mode='modal'>
              <Button
                type='button'
                variant={mode === 'login' ? 'default' : 'outline'}
                className='min-h-11 justify-start'
              >
                <KeyRound className='mr-2 h-4 w-4' />
                {primaryLabel}
              </Button>
            </SignInButton>
            <SignUpButton mode='modal'>
              <Button
                type='button'
                variant={mode === 'register' ? 'default' : 'outline'}
                className='min-h-11 justify-start'
              >
                <UserPlus className='mr-2 h-4 w-4' />
                Create Clerk user
              </Button>
            </SignUpButton>
          </div>
        </Show>

        <Show when='signed-in'>
          <div className='flex items-center justify-between gap-3 rounded-md border border-border bg-muted/40 p-3'>
            <p className='text-xs text-muted-foreground' role='status'>
              {syncMessage || 'Clerk session active.'}
            </p>
            <UserButton />
          </div>
        </Show>
      </div>
    </section>
  );
}

export function ClerkShowcaseControls() {
  if (!isClerkEnabled) {
    return null;
  }

  return <EnabledClerkShowcaseControls />;
}

function EnabledClerkShowcaseControls() {
  return (
    <div className='space-y-3 rounded-md border border-sidebar-border/70 p-3 text-sm text-sidebar-foreground'>
      <Show when='signed-out'>
        <div className='grid gap-2'>
          <SignInButton mode='modal'>
            <Button
              type='button'
              variant='ghost'
              className='min-h-11 w-full justify-start gap-2 rounded-md border border-sidebar-border bg-transparent px-3 text-left font-normal text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:hover:bg-sidebar-accent dark:hover:text-sidebar-accent-foreground'
            >
              <KeyRound className='h-4 w-4' />
              <span>Sign in with Clerk</span>
            </Button>
          </SignInButton>
          <SignUpButton mode='modal'>
            <Button
              type='button'
              variant='ghost'
              className='min-h-11 w-full justify-start gap-2 rounded-md border border-sidebar-border bg-transparent px-3 text-left font-normal text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:hover:bg-sidebar-accent dark:hover:text-sidebar-accent-foreground'
            >
              <UserPlus className='h-4 w-4' />
              <span>Create Clerk user</span>
            </Button>
          </SignUpButton>
        </div>
      </Show>

      <Show when='signed-in'>
        <div className='flex items-center justify-between gap-3'>
          <div className='min-w-0'>
            <p className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-sidebar-foreground/70'>
              <Building2 className='h-4 w-4' />
              Clerk organization
            </p>
            <div className='mt-2'>
              <OrganizationSwitcher />
            </div>
          </div>
          <UserButton />
        </div>
      </Show>
    </div>
  );
}
