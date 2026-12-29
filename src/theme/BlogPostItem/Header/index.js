import React from 'react';
import {useBlogPost} from '@docusaurus/theme-common/internal';
import Header from '@theme-original/BlogPostItem/Header';
import TOCCollapsible from '@theme/TOCCollapsible';

export default function ArticleHeader(props) {
  const {toc, frontMatter} = useBlogPost();
  return (
    <>
      <Header {...props} />
      {toc.length > 0 && !frontMatter.hide_table_of_contents && (
        <TOCCollapsible className="article-mobile-toc" toc={toc}
          minHeadingLevel={frontMatter.toc_min_heading_level}
          maxHeadingLevel={frontMatter.toc_max_heading_level} />
      )}
    </>
  );
}
