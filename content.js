// The painting checks library: the master copy of every check, and the cards built from them.
// Edit a check here and it changes on every card, the wizard, focus mode and the Studio page.
const PNC_CONTENT = (() => {
  // label/line = how the check reads on a card; ask = the plain question; used = false until a card uses it.
  const checks = {
    reference: { name: 'Reference', skill: 'Setup', ask: "Next one from this week's shortlist. One swap." },
    palette: { name: 'Palette', skill: 'Color', ask: "3 colors from today's palette, plus 1 optional accent." },
    done: { name: 'Done looks like', skill: 'Finishing', ask: 'One sentence: when do I stop?',
      line: 'one sentence, so I know when to stop.' },

    crop: { name: 'Crop', skill: 'Composition', ask: "What's in, what's out, where does the house sit?",
      line: "what's in, what's out, where the house sits (off-center is safer)." },
    leaveout: { name: 'Leave one thing out', label: 'Leave one out', skill: 'Composition',
      ask: 'Which detail from the photo am I dropping?', line: "one thing from the photo I'm leaving out." },
    focal: { name: 'Focal point', skill: 'Composition', ask: 'What do I want seen first? Second? Third?',
      line: 'what do I want seen first? Second? Third?' },
    horizon: { name: 'Horizon line', skill: 'Composition', ask: 'Low (big sky) or high?' },
    overlap: { name: 'Overlap for depth', skill: 'Composition', ask: 'Does something sit in front of something else?',
      line: 'does something sit in front of something else?' },

    darkest: { name: 'Darkest dark', skill: 'Value', ask: 'Where is the darkest spot? House against sky, or sky against house?',
      line: 'where is it? House against sky, or sky against house?' },
    valueplan: { name: 'Value plan', skill: 'Value', ask: 'Mostly light or mostly dark?',
      line: "mostly light or mostly dark? Where's the darkest dark?" },
    glow: { name: "Where's the glow?", label: 'Glow', skill: 'Value', ask: 'Where is the lightest light, and how do I protect it?',
      line: "where's the lightest light? Decide it first and protect it." },
    groups: { name: '3 to 4 value groups', label: 'Value groups', skill: 'Value', ask: 'Can I sort everything into light, mid and dark?',
      line: 'can I sort everything into light, mid and dark? 3 to 4 groups, no more.' },
    notan: { name: 'Notan', label: 'Notan (1 minute)', skill: 'Value',
      ask: 'Does a 1-minute black-and-white sketch still read clearly? Tests crop, value plan and darkest dark together.',
      line: 'stamp-sized, black and white. Does it still read clearly?' },

    warmcool: { name: 'Warm against cool', skill: 'Color', ask: 'Which is warm, which is cool?',
      line: 'which is warm, which is cool? Warm house, cool sky, or the other way round.' },
    richdull: { name: 'Rich or dull', skill: 'Color', ask: 'Mostly rich or mostly muted color?',
      line: 'mostly rich or mostly muted color? Pick one to dominate.' },
    accent: { name: 'One accent', skill: 'Color', ask: 'Where does the single strong color go?',
      line: 'a single spot of strong color, everything else muted.' },

    edge: { name: 'Sharpest edge', skill: 'Edges and marks', ask: 'Is the sharpest edge on the house, softer edges elsewhere?',
      line: 'where is it? Sharp on the main subject, softer everywhere else.' },
    mark: { name: 'One mark rule', skill: 'Edges and marks', ask: 'Biggest brush only, or separate strokes with no blending?',
      line: 'biggest brush only, or separate strokes with no blending.' },

    skymood: { name: 'Sky mood', label: 'Sky mood, in one word', skill: 'Mood', ask: 'One word: glowy, stormy, calm, sunset?',
      line: 'glowy, stormy, calm, sunset...' },

    center: { name: 'Nothing in the center', skill: 'Avoid', ask: 'Is the house or horizon dead center?',
      line: 'not the house, not the horizon.' },
    spacing: { name: 'No equal spacing', skill: 'Avoid', ask: 'Are repeated shapes the same size and gap?',
      line: 'trees, windows, posts vary in size and gap.' },
    kissing: { name: 'No kissing shapes', skill: 'Avoid', ask: 'Do any shapes just touch?',
      line: 'overlap clearly or leave a clear gap.' }
  };
  const skills = ['Setup', 'Composition', 'Value', 'Color', 'Edges and marks', 'Mood', 'Finishing', 'Avoid'];

  // A card item is a check id, or { id, label?, line? } where the card words it its own way.
  const cards = {
    1: { title: '1 · Structure', items: ['crop', 'darkest', 'leaveout'] },
    2: { title: '2 · Mood', items: ['skymood', 'warmcool', 'glow'] },
    3: { title: '3 · Light and shape', items: ['leaveout', 'darkest', 'glow'] },
    4: { title: '4 · Scene', items: ['crop', 'skymood', 'warmcool'] },
    5: { title: '5 · Shape and color', items: ['crop', 'leaveout', 'warmcool'] },
    6: { title: '6 · Value and mood', items: ['darkest', 'skymood', 'glow'] },
    7: { title: '7 · Depth and edges', items: ['overlap', 'edge', 'crop'] },
    8: { title: '8 · Simple values', items: ['groups', 'glow', 'leaveout'] },
    9: { title: '9 · Color mood', items: ['richdull', 'warmcool', 'skymood'] },
    10: { title: '10 · Focus', items: ['focal',
      { id: 'glow', line: "where's the lightest light? Does it support the focal point, or distract?" }, 'leaveout'] },
    full: { title: 'Full card · energy nights', items: [
      { id: 'reference', line: 'the next one from my folder. No scrolling for a better one.' },
      { id: 'crop', line: "what's in, what's out, where the house sits." },
      'skymood',
      'valueplan',
      { id: 'palette', line: "which colors from today's palette? Whole palette allowed." },
      { id: 'leaveout', label: 'Simplify' },
      'done'
    ] }
  };
  const wildIds = ['mark', 'accent', 'notan'];
  const avoidIds = ['center', 'spacing', 'kissing'];

  const item = it => {
    const o = typeof it === 'string' ? { id: it } : it;
    const c = checks[o.id];
    return { id: o.id, label: o.label || c.label || c.name, line: o.line || c.line || c.ask, skill: c.skill };
  };
  const cardItems = id => cards[id].items.map(item);
  const quickIds = Object.keys(cards).filter(k => k !== 'full');
  const reminders = ['reference', 'palette', 'done'];
  const usedOn = id => {
    const where = [];
    if (reminders.includes(id)) where.push('Every card');
    else if (cards.full.items.some(it => item(it).id === id)) where.push('Full');
    const nums = quickIds.filter(k => cards[k].items.some(it => item(it).id === id));
    if (nums.length) where.push(nums.join(', '));
    if (wildIds.includes(id)) where.push('Wildcard');
    if (avoidIds.includes(id)) where.push('Avoid card');
    return where.join(', ');
  };
  const used = new Set(Object.keys(checks).filter(id => usedOn(id)));

  return {
    checks, skills, cards, quickIds, cardItems, used, usedOn,
    wilds: Object.fromEntries(wildIds.map(id => [id, { name: item(id).label, text: item(id).line }])),
    avoid: avoidIds.map(id => ({ name: item(id).label, text: item(id).line })),
    // Thumbnail first: the default habit, and other kinds for nights with more energy.
    thumbnails: {
      main: { name: 'Value thumbnail', text: 'stamp-sized, 3 value groups (light, mid, dark), about 2 minutes.' },
      card: ['Thumbnail first', 'Stamp-sized, 3 value groups (light, mid, dark), about 2 min.'],
      copy: ['Thumbnail first', 'Their painting, stamp-sized, 3 value groups. How did they plan the lights and darks? What did they leave out?'],
      minutes: 2,
      more: [
        { name: 'Three crops, pick one', text: 'three tiny thumbnails with different crops; paint the best one.' },
        { name: 'Color note', text: 'a small patch study of the main colors, handy with a new palette.' },
        { name: 'Line only', text: 'just the big shapes and where things sit. Fastest, teaches the least.' }
      ]
    },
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
    // Plan a photo: a pen-only night that ends with thumbnails instead of a painting.
    plan: {
      title: 'Plan a photo',
      photo: ['The photo', "Next one from this week's shortlist."],
      about: ["It's about…", 'One sentence: "small house under a huge sky".'],
      checks: [
        '<b>Three thumbnails:</b> a different crop or horizon each time.',
        '<b>Three tones:</b> 4 to 6 big shapes. Lightest light meets darkest dark at the subject.',
        "<b>Don't obey the photo:</b> remove or move one thing.",
        '<b>Pick the best:</b> paint it another night, only if I feel like it.'
      ]
    },
    // In order. With a `card`, every logged night of that card counts; without one, it's counted by hand.
    challenges: [
      { id: 'photos', title: 'Ten photos, three thumbnails each', goal: 10, card: 'plan',
        text: 'Thirty decisions, no painting needed. Every Plan a photo night fills one.' },
      { id: 'finished', title: 'Ten finished paintings', goal: 10,
        text: 'Gouache, watercolor or pastels. Start with my favorite thumbnails.' }
    ],
    // Look back: questions for after painting; `one` is the single most useful of them.
    lookback: {
      one: 'What one thing would improve this the most?',
      all: [
        { id: 'focal', name: 'Focal point', text: 'did it read immediately? If not where I intended, the values need work.' },
        { id: 'values', name: 'Values', text: 'did I protect my value structure?' },
        { id: 'quiet', name: 'Quiet areas', text: 'did I overwork secondary areas? Could more have stayed quieter?' },
        { id: 'clarity', name: 'Clarity', text: 'where did I lose it?' },
        { id: 'one', name: 'One thing', text: 'what one thing would improve this the most?' }
      ]
    },
    steps: {
      1: { name: 'Copy with one change' },
      2: { name: 'My reference, borrowed treatment' },
      3: { name: 'Fully my own', text: 'reference, decisions, style' }
    }
  };
})();
