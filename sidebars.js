// @ts-check
const topics = require('./topics');

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
module.exports = {
  tutorialSidebar: [
    'intro',
    ...topics.map(({label, slug, description, items}) => ({
      type: /** @type {const} */ ('category'),
      label,
      link: {type: /** @type {const} */ ('generated-index'), slug, description},
      items,
    })),
  ],
};
