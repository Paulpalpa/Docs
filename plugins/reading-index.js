const topics = require('../topics');

module.exports = function readingIndex() {
  return {
    name: 'reading-index',
    contentLoaded({allContent, actions}) {
      const {blogPosts} = allContent['docusaurus-plugin-content-blog'].default;
      const {loadedVersions} = allContent['docusaurus-plugin-content-docs'].default;
      const posts = blogPosts.map(({metadata}) => {
        const {title, permalink, date, description, tags, readingTime, frontMatter} = metadata;
        return {title, permalink, date, description, tags, readingTime, image: frontMatter.image};
      });
      const byId = new Map(loadedVersions[0].docs.map(doc => [doc.id, doc]));
      const notes = [];
      const sections = topics.map(({items, slug, ...topic}) => {
        const links = items.map(id => {
          const {title, permalink, description, frontMatter} = byId.get(id);
          const label = frontMatter.sidebar_label || title;
          notes.push({title, permalink, description, label, topic: topic.label});
          return {label, permalink};
        });
        return {...topic, links, permalink: '/docs' + slug};
      });
      const {title, permalink, description} = byId.get('intro');
      notes.unshift({title, permalink, description});
      actions.setGlobalData({posts, notes, sections});
    },
  };
};
