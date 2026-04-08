const express = require('express');
const morgan = require('morgan');
const fs = require('fs');

const app = express();
app.use(morgan('dev'));
app.use(express.json());
//Track//
const startTime = Date.now();

//Sanitize//
function sanitize(str) {
    if (typeof str !== 'string') return str;
    return str
        .replace(/<[^>]*>?/gm, '')//HTML//
        .replace(/(;|--|\/\*|\*\/)/g, '');//SQL//
}
//Practice Data//
let todoItems = [
    {
        todoItemId: 0,
        name: 'an item',
        priority: 3,
        completed: false
    },
    {
        todoItemId: 1,
        name: 'another item',
        priority: 2,
        completed: false
    },
    {
        todoItemId: 2,
        name: 'a done item',
        priority: 1,
        completed: true
    }
];
//Routes//
app.get('/', (req, res) => {
    res.status(200).json({ status: 'ok' });
});
//All Items//
app.get('/api/TodoItems', (req, res) => {
    res.status(200).json(todoItems);
});
//Completed Items//
app.get('/api/TodoItems/completed', (req, res) => {
    const completed = todoItems.filter(t => t.completed === true);
    res.status(200).json(completed);
});
//Incomplete Items//
app.get('/api/TodoItems/incomplete', (req, res) => {
    const incomplete = todoItems.filter(t => t.completed === false);
    res.status(200).json(incomplete);
});
//Single Item//
app.get('/api/TodoItems/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const item = todoItems.find(t => t.todoItemId === id);

    if (!item) {
        return res.status(404).json({ error: 'Item not found' });
    }

    res.status(200).json(item);
});
//Post Item//
app.post('/api/TodoItems', (req, res) => {
    const { todoItemId, name, priority, completed } = req.body;

    if (typeof todoItemId !== 'number' || typeof name !== 'string' || typeof priority !== 'number' || typeof completed !== 'boolean') {
        return res.status(400).json({ error: 'Invalid input' });
    }

    const newItem = {
        todoItemId,
        name: sanitize(name),
        priority,
        completed
    };

    todoItems.push(newItem);
    res.status(201).json(newItem);
});
//PUT Item//
app.put('/api/TodoItems/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = todoItems.findIndex(t => t.todoItemId === id);

    if (index === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }

    const updatedItem = {
        todoItemId: id,
        name: sanitize(req.body.name),
        priority: req.body.priority,
        completed: req.body.completed
    };

    todoItems[index] = updatedItem;
    res.status(200).json(updatedItem);
});
//PATCH Item//
app.patch('/api/TodoItems/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const item = todoItems.find(t => t.todoItemId === id);

    if (!item)
        return res.status(404).json({ error: 'Item not found' });

    if (req.body.name !== undefined)
        item.name = sanitize(req.body.name);

    if (req.body.priority !== undefined)
        item.priority = req.body.priority;

    if (req.body.completed !== undefined)
        item.completed = req.body.completed;

    res.status(200).json(item);
});
//Delete Item//
app.delete('/api/TodoItems/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = todoItems.findIndex(t => t.todoItemId === id);

    if (index === -1)
        return res.status(404).json({ error: 'Item not found' });

    const deleted = todoItems.splice(index, 1)[0];
    res.status(200).json(deleted);
});
//Error Handling//
app.use((err, req, res, next) => {
    const log = `[${new Date().toISOString()}] ${err.stack}\n`;
    fs.appendFileSync('error.log', log);
    res.status(500).json({ error: 'Internal Server Error' });
});

module.exports = app;
