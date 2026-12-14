(function (root, factory) {
  const collections = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = collections;
  else root.TimelineCollections = collections;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return [
    {
      id: 'world-events',
      name: 'World events',
      description: 'Major events and milestones from 1789 to 1994.',
      csv: [
        'e,French Revolution,1789,1799',
        't,Haitian independence,1804',
        'e,World War I,1914,1918',
        'e,Great Depression,1929,1939',
        'e,World War II,1939,1945',
        't,United Nations founded,1945',
        't,Indian independence,1947',
        't,Apollo 11 Moon landing,1969',
        't,Berlin Wall opens,1989',
        't,South Africa first democratic election,1994'
      ].join('\n')
    },
    {
      id: 'famous-people',
      name: 'Famous people',
      description: 'Historical figures from science, social reform, and public life.',
      csv: [
        'p,Abraham,Lincoln,,1809,1865',
        'p,Charles,Darwin,,1809,1882',
        'p,Florence,Nightingale,,1820,1910',
        'p,Marie,Sklodowska,Curie,1867,1934',
        'p,Mohandas,Gandhi,,1869,1948',
        'p,Albert,Einstein,,1879,1955',
        'p,Frida,Kahlo,,1907,1954',
        'p,Rosa,McCauley,Parks,1913,2005',
        'p,Nelson,Mandela,,1918,2013',
        'p,Martin Luther,King,,1929,1968'
      ].join('\n')
    },
    {
      id: 'surprising-overlaps',
      name: 'Surprising overlaps',
      description: 'Lincoln and Darwin shared a birthday; Nintendo and the Eiffel Tower date to 1889; Nightingale and Curie lived during the first powered flight.',
      csv: [
        'p,Abraham,Lincoln,,1809,1865',
        'p,Charles,Darwin,,1809,1882',
        'p,Florence,Nightingale,,1820,1910',
        'p,Marie,Sklodowska,Curie,1867,1934',
        'p,Albert,Einstein,,1879,1955',
        'p,Martin Luther,King,,1929,1968',
        't,Nintendo founded,1889',
        't,Eiffel Tower completed,1889',
        't,Wright brothers first powered flight,1903',
        't,Yuri Gagarin first human spaceflight,1961'
      ].join('\n')
    },
    {
      id: 'space-exploration',
      name: 'Space exploration',
      description: 'From the first satellite to Mars rovers and space telescopes.',
      csv: [
        't,Sputnik 1 launched,1957',
        't,Yuri Gagarin first human spaceflight,1961',
        't,Apollo 11 Moon landing,1969',
        't,Voyager 1 launched,1977',
        't,Hubble Space Telescope launched,1990',
        't,International Space Station first module launched,1998',
        't,Perseverance rover lands on Mars,2021',
        't,James Webb Space Telescope launched,2021'
      ].join('\n')
    },
    {
      id: 'inventions',
      name: 'Inventions and technology',
      description: 'Milestones in plumbing, transportation, food, communication, and computing.',
      csv: [
        't,Tremont House opens with indoor plumbing,1829',
        't,Bell telephone patent,1876',
        't,Benz automobile patent application,1886',
        't,Wright brothers first powered flight,1903',
        't,Machine-sliced bread sold,1928',
        't,First transistor demonstrated,1947',
        't,Intel 4004 microprocessor introduced,1971',
        't,World Wide Web proposed,1989',
        't,First iPhone introduced,2007'
      ].join('\n')
    },
    {
      id: 'classic-literature',
      name: 'Classic literature',
      description: 'Publication years for classic novels and their authors.',
      csv: [
        't,Don Quixote Part I by Miguel de Cervantes,1605',
        't,Pride and Prejudice by Jane Austen,1813',
        't,Frankenstein by Mary Shelley,1818',
        't,Jane Eyre by Charlotte Bronte,1847',
        't,Wuthering Heights by Emily Bronte,1847',
        't,Moby-Dick by Herman Melville,1851',
        "t,Alice's Adventures in Wonderland by Lewis Carroll,1865",
        't,The Great Gatsby by F. Scott Fitzgerald,1925'
      ].join('\n')
    }
  ];
});
