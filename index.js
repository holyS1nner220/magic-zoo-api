const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());

let magicalCreatures = [
  {
    id: 1,
    name: 'Серебряногривый Единорог',
    type: 'мифический',
    magicPower: 8,
    habitat: 'зачарованный лес'
  },
  {
    id: 2,
    name: 'Огненный Дракон',
    type: 'дракон',
    magicPower: 9,
    habitat: 'вулканическая гора'
  }
];

// GET все
app.get('/creatures', (req, res) => {
  res.json(magicalCreatures);
});

// GET по ID
app.get('/creatures/:id', (req, res) => {
  const id = Number(req.params.id);
  const creature = magicalCreatures.find(c => c.id === id);

  if (!creature) {
    return res.status(404).json({ error: 'Существо не найдено' });
  }

  res.json(creature);
});

// POST
app.post('/creatures', (req, res) => {
  const { name, type, magicPower, habitat } = req.body;

  if (!name || !type || !magicPower || !habitat) {
    return res.status(400).json({ error: 'Заполни все поля' });
  }

  const newCreature = {
    id: magicalCreatures.length + 1,
    name,
    type,
    magicPower,
    habitat
  };

  magicalCreatures.push(newCreature);

  res.status(201).json(newCreature);
});

// PUT
app.put('/creatures/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = magicalCreatures.findIndex(c => c.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Существо не найдено' });
  }

  magicalCreatures[index] = { id, ...req.body };

  res.json(magicalCreatures[index]);
});

// DELETE
app.delete('/creatures/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = magicalCreatures.findIndex(c => c.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Существо не найдено' });
  }

  magicalCreatures.splice(index, 1);

  res.json({ message: 'Существо удалено' });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
});