// Card extras shared by the card page (focus mode), the Studio page and the stats page.
const PNC_CONTENT = {
  wilds: {
    mark: { name: 'One mark rule', text: 'biggest brush only, or separate strokes with no blending.' },
    accent: { name: 'One accent', text: 'a single spot of strong color, everything else muted.' },
    notan: { name: 'Notan (1 minute)', text: 'stamp-sized, black and white. Does it still read clearly?' }
  },
  avoid: [
    { name: 'Nothing in the center', text: 'not the house, not the horizon.' },
    { name: 'No equal spacing', text: 'trees, windows, posts vary in size and gap.' },
    { name: 'No kissing shapes', text: 'overlap clearly or leave a clear gap.' }
  ],
  // Copy mode: copying someone else's painting with one change (step 1 toward my own).
  copy: {
    title: 'Copy with one change',
    painting: ['The painting', 'One I love. Note the artist.'],
    changes: [
      'Different sky, time of day or season',
      'Swap the house for one from my own reference',
      'My own 3-color palette, or a new crop',
      'Redo it in gouache, or as pen and wash',
      'Leave half the details out, keep the mood'
    ],
    checks: [
      '<b>Look first:</b> what do I love about it, in one word?',
      '<b>Big shapes first:</b> squint, copy the shapes and values before any detail.',
      '<b>Make the change on purpose:</b> decide it before the first wash, not halfway.'
    ]
  },
  steps: {
    1: { name: 'Copy with one change' },
    2: { name: 'My reference, borrowed treatment' },
    3: { name: 'Fully my own', text: 'reference, decisions, style' }
  }
};
