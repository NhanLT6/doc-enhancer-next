import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/tiptap/styles.css';
import '@mantine/nprogress/styles.css';
import './globals.css';
import { ColorSchemeScript, MantineProvider, mantineHtmlProps } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { Metadata } from 'next';
import React from 'react';
import { theme } from '@/theme';
import { AppLayout } from './components/AppLayout';
import { RouterTransition } from './components/RouterTransition';

export const metadata: Metadata = {
  title: 'Doc Enhancer',
  description: 'AI-powered documentation enhancement tool',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme="auto" />
        <link rel="shortcut icon" href="/favicon.svg" />
        <meta name="viewport" content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no" />
      </head>

      <body>
        <MantineProvider theme={theme} defaultColorScheme="auto">
          <RouterTransition />

          <ModalsProvider>
            <Notifications />
            <AppLayout>{children}</AppLayout>
          </ModalsProvider>
        </MantineProvider>
      </body>
    </html>
  );
}
