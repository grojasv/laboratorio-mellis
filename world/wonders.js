// The wonders of the island: what all the prizes of all the corners build together (docs/WORLD.md, "The wonders"). In the order they
// come. id: never renamed nor moved (it is what is saved); a new one goes at the end. says: what the twins say when it opens.
// How it looks, its building site and what it does when she touches it are the land's.
window.WorldWonders = (() => {
  const L = (ca, es, en) => ({ ca, es, en });
  return [
    { id: 'lighthouse', name: L('El far', 'El faro', 'The lighthouse'), says: L("S'ha encès el far!", '¡Se ha encendido el faro!', 'The lighthouse is on!') },
    { id: 'train', name: L('El trenet', 'El trenecito', 'The little train'), says: L('Ja passa el trenet! Hi pujam?', '¡Ya pasa el trenecito! ¿Subimos?', 'Here comes the little train! Shall we get on?') },
    { id: 'wheel', name: L('La nòria', 'La noria', 'The big wheel'), says: L('La nòria ja roda! Pega-li una bona empenta!', '¡La noria ya gira! ¡Dale un buen empujón!', 'The big wheel is turning! Give it a good push!') },
    { id: 'fireworks', name: L('El port dels focs', 'El puerto de los fuegos', 'The firework harbour'), says: L('Toca el cel, i hi haurà focs artificials!', '¡Toca el cielo y habrá fuegos artificiales!', 'Touch the sky, and there will be fireworks!') },
    { id: 'balloon', name: L('El globus taronja', 'El globo naranja', 'The orange balloon'), says: L("El globus ja vola! Porta'l tu!", '¡El globo ya vuela! ¡Llévalo tú!', 'The balloon is flying! You fly it!') },
    { id: 'submarine', name: L('El submarí', 'El submarino', 'The submarine'), says: L('Tenim un submarí! Què hi deu haver, davall la mar?', '¡Tenemos un submarino! ¿Qué habrá debajo del mar?', 'We\'ve got a submarine! What\'s down there, under the sea?') },
    { id: 'whale', name: L('La balena', 'La ballena', 'The whale'), says: L('Ha vengut una balena! Canta-li, i et contestarà!', '¡Ha venido una ballena! ¡Cántale y te contestará!', 'A whale has come! Sing to her, and she\'ll answer!') },
    { id: 'cable', name: L('El telefèric', 'El teleférico', 'The cable car'), says: L('El telefèric ja puja a la Serra! I després, cap avall!', '¡El teleférico ya sube a la sierra! ¡Y luego, cuesta abajo!', 'The cable car is going up the mountain! And then, down we go!') },
    // the last one, whatever comes before it: it needs prizes of every game of the lab (team)
    { id: 'drac', team: true, name: L('El drac de la Dragonera', 'El dragón de la Dragonera', 'The dragon of Sa Dragonera'), says: L("S'ha despertat el drac! Vol volar amb tothom!", '¡Se ha despertado el dragón! ¡Quiere volar con todos!', 'The dragon is awake! It wants to fly with everybody!'), full: L("Heu saludat tota l'illa! Visca el drac!", '¡Habéis saludado a toda la isla! ¡Viva el dragón!', 'You\'ve said hello to the whole island! Hooray for the dragon!') },
  ];
})();
