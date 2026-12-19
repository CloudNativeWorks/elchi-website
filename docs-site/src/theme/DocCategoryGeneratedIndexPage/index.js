import React from 'react';
import Head from '@docusaurus/Head';
import Original from '@theme-original/DocCategoryGeneratedIndexPage';

// Swizzle "wrap": the auto-generated /category/* index pages are link lists
// with no content of their own (and are left out of the sitemap in
// docusaurus.config.ts). Like the tag pages they stay crawlable but are kept
// out of the index; links are still followed.
export default function DocCategoryGeneratedIndexPageWrapper(props) {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex, follow" />
      </Head>
      <Original {...props} />
    </>
  );
}
