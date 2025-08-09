const express = require('express');
require('dotenv').config();
const admin = require("./firebase-config");
const path = require('path');

const app = express();
const db = admin.firestore();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.get('/', async (req, res) => {
    try {
        const periodsRef = db.collection('periods');
        const snapshot = await periodsRef.orderBy('timestamp', 'desc').get();

        const periods = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        let totalDelay = 0, count = 0;
        const differences = [];

        for (let i = 0; i < periods.length - 1; i++) {
            const diff = (periods[i].timestamp - periods[i+1].timestamp) / (1000 * 60 * 60 * 24);
            differences.push(diff);
            totalDelay += (diff - 30);
            count++;
        }

        let avgDelay, avgDelayLabel, status = 'neutral';
        if (count > 0) {
            avgDelay = (totalDelay / count).toFixed(2);
        if (avgDelay > 0) {
            avgDelayLabel = `${avgDelay} days late`;
            status = 'late';
        } else if (avgDelay < 0) {
            avgDelayLabel = `${Math.abs(avgDelay)} days early`;
            status = 'early';
        } else {
            avgDelayLabel = 'Perfect 30-day average ❤️';
            status = 'on-time';
        }
        } else {
            avgDelayLabel = 'No data yet';
        }

        res.render('index', { periods, differences, avgDelayLabel, status });
    } catch (error) {
        console.error('Error fetching periods:', error);
        res.render('index', { periods: [], differences: [], avgDelayLabel: 'No data yet', status: 'neutral' });
    }
});


app.post('/add-period', async (req, res) => {
    try {
        const { dateTime, note } = req.body;
        const timestamp = new Date(dateTime).getTime();
        await db.collection('periods').add({ dateTime, timestamp, note });
        res.json({ message: 'Period added successfully!' });
    } catch (error) {
        console.error('Error adding period:', error);
        res.status(500).json({ error: 'Failed to add period' });
    }
});

app.put('/update-period/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { dateTime, note } = req.body;
        const timestamp = new Date(dateTime).getTime();

        const periodRef = db.collection('periods').doc(id);
        await periodRef.update({ dateTime, timestamp, note });

        res.json({ message: 'Period updated successfully!' });
    } catch (error) {
        console.error('Error updating period:', error);
        res.status(500).json({ error: 'Failed to update period' });
    }
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
