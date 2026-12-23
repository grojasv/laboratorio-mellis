// The wonders of the island: what all the prizes of all the corners build together (docs/WORLD.md, "The wonders"). In the order they
// come. id: never renamed nor moved (it is what is saved); a new one goes at the end. says: what the twins say when it opens.
// How it looks, its building site and what it does when she touches it are the land's.
window.WorldWonders = (() => {
  const L = (ca, es, en) => ({ ca, es, en });
  return [
    { id: 'lighthouse', name: L('El far', 'El faro', 'The lighthouse'), says: L("S'ha encès el far!", '¡Se ha encendido el faro!', 'The lighthouse is on!') },
    { id: 'train', name: L('El trenet', 'El trenecito', 'The little train'), says: L('Ja passa el trenet! Hi pujam?', '¡Ya pasa el trenecito! ¿Subimos?', 'Here comes the little train! Shall we get on?') },
  ];
})();
