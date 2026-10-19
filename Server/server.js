const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Serve static files from Client directory
app.use(express.static(path.join(__dirname, '../Client')));

// MongoDB Connection - Update with your Atlas URI for production
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/churchDB";
mongoose.connect(MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("MongoDB connection error:", err));

// ============ DATABASE SCHEMAS ============

// Sermons
const sermonSchema = new mongoose.Schema({
  title: String,
  message: String,
  videoUrl: String,
  date: { type: Date, default: Date.now }
});
const Sermon = mongoose.model("Sermon", sermonSchema);

// Programmes
const programmeSchema = new mongoose.Schema({
  programmeId: { type: String, unique: true },
  title: String,
  date: String,
  year: String,
  details: String,
  lastUpdated: { type: Date, default: Date.now }
});
const Programme = mongoose.model("Programme", programmeSchema);

// Prayer Requests
const prayerSchema = new mongoose.Schema({
  name: String,
  phone: String,
  request: String,
  type: String,
  isPublic: Boolean,
  urgent: Boolean,
  answered: { type: Boolean, default: false },
  date: String
});
const PrayerRequest = mongoose.model("PrayerRequest", prayerSchema);

// Church Events
const eventSchema = new mongoose.Schema({
  title: String,
  date: String,
  time: String,
  location: String,
  category: String,
  createdAt: { type: Date, default: Date.now }
});
const ChurchEvent = mongoose.model("ChurchEvent", eventSchema);

// Gallery Photos
const gallerySchema = new mongoose.Schema({
  title: String,
  category: String,
  data: String,
  date: String
});
const GalleryPhoto = mongoose.model("GalleryPhoto", gallerySchema);

// Small Groups
const groupSchema = new mongoose.Schema({
  name: String,
  type: String,
  leader: String,
  contact: String,
  description: String,
  schedule: String,
  members: { type: Number, default: 1 },
  created: String
});
const SmallGroup = mongoose.model("SmallGroup", groupSchema);

// Devotionals
const devotionalSchema = new mongoose.Schema({
  title: String,
  verse: String,
  text: String,
  prayer: String,
  date: { type: Date, default: Date.now }
});
const Devotional = mongoose.model("Devotional", devotionalSchema);

// Key Texts
const keyTextSchema = new mongoose.Schema({
  verse: String,
  text: String
});
const KeyText = mongoose.model("KeyText", keyTextSchema);

// Announcements
const announcementSchema = new mongoose.Schema({
  title: String,
  content: String,
  date: String,
  isPublic: { type: Boolean, default: true }
});
const Announcement = mongoose.model("Announcement", announcementSchema);

// Visitors
const visitorSchema = new mongoose.Schema({
  name: String,
  phone: String,
  email: String,
  address: String,
  visitedDate: String,
  firstVisit: Boolean
});
const Visitor = mongoose.model("Visitor", visitorSchema);

// Deacons
const deaconSchema = new mongoose.Schema({
  name: String,
  phone: String,
  role: String,
  dutyDate: String
});
const Deacon = mongoose.model("Deacon", deaconSchema);

// Church Songs/Videos
const songSchema = new mongoose.Schema({
  title: String,
  choir: String,
  artist: String,
  url: String,
  description: String,
  date: String
});
const Song = mongoose.model("Song", songSchema);

// Treasury
const treasurySchema = new mongoose.Schema({
  type: String, // tithe, offering, expense
  amount: Number,
  description: String,
  date: String,
  memberPhone: String
});
const Treasury = mongoose.model("Treasury", treasurySchema);

// Elders
const elderSchema = new mongoose.Schema({
  name: String,
  phone: String,
  email: String,
  role: String,
  isOnDuty: Boolean
});
const Elder = mongoose.model("Elder", elderSchema);

// Pastors
const pastorSchema = new mongoose.Schema({
  name: String,
  title: String,
  phone: String,
  email: String,
  bio: String,
  photo: String
});
const Pastor = mongoose.model("Pastor", pastorSchema);

// Church Info
const churchInfoSchema = new mongoose.Schema({
  key: String,
  value: String
});
const ChurchInfo = mongoose.model("ChurchInfo", churchInfoSchema);

// ============ API ROUTES ============

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Omung'i SDA Church API is running" });
});

// Sermont
app.get("/api/sermons", async (req, res) => {
  try {
    const sermons = await Sermon.find().sort({ date: -1 });
    res.json(sermons);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch sermons" });
  }
});
app.post("/api/sermons", async (req, res) => {
  try {
    const sermon = new Sermon(req.body);
    await sermon.save();
    res.json(sermon);
  } catch (err) {
    res.status(500).json({ error: "Failed to save sermon" });
  }
});
app.delete("/api/sermons/:id", async (req, res) => {
  try {
    await Sermon.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete sermon" });
  }
});

// Programmes
app.get("/api/programmes", async (req, res) => {
  try {
    const programmes = await Programme.find();
    res.json(programmes);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch programmes" });
  }
});
app.post("/api/programmes", async (req, res) => {
  try {
    const { programmeId, title, date, year, details } = req.body;
    let programme = await Programme.findOne({ programmeId });
    if (programme) {
      programme.date = date; programme.year = year; programme.details = details;
      programme.lastUpdated = Date.now();
    } else {
      programme = new Programme({ programmeId, title, date, year, details });
    }
    await programme.save();
    res.json(programme);
  } catch (err) {
    res.status(500).json({ error: "Failed to save programme" });
  }
});

// Devotionals
app.get("/api/devotionals", async (req, res) => {
  try {
    const devotionals = await Devotional.find().sort({ date: -1 });
    res.json(devotionals);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch devotionals" });
  }
});
app.post("/api/devotionals", async (req, res) => {
  try {
    const devotional = new Devotional(req.body);
    await devotional.save();
    res.json(devotional);
  } catch (err) {
    res.status(500).json({ error: "Failed to save devotional" });
  }
});
app.delete("/api/devotionals/:id", async (req, res) => {
  try {
    await Devotional.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete devotional" });
  }
});

// Key Texts
app.get("/api/keytexts", async (req, res) => {
  try {
    const texts = await KeyText.find();
    res.json(texts);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch key texts" });
  }
});
app.post("/api/keytexts", async (req, res) => {
  try {
    const text = new KeyText(req.body);
    await text.save();
    res.json(text);
  } catch (err) {
    res.status(500).json({ error: "Failed to save key text" });
  }
});
app.delete("/api/keytexts/:id", async (req, res) => {
  try {
    await KeyText.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete key text" });
  }
});

// Announcements
app.get("/api/announcements", async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ _id: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch announcements" });
  }
});
app.post("/api/announcements", async (req, res) => {
  try {
    const announcement = new Announcement(req.body);
    await announcement.save();
    res.json(announcement);
  } catch (err) {
    res.status(500).json({ error: "Failed to save announcement" });
  }
});
app.delete("/api/announcements/:id", async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete announcement" });
  }
});

// Prayer Requests
app.get("/api/prayers", async (req, res) => {
  try {
    const prayers = await PrayerRequest.find().sort({ _id: -1 });
    res.json(prayers);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch prayers" });
  }
});
app.post("/api/prayers", async (req, res) => {
  try {
    const prayer = new PrayerRequest(req.body);
    await prayer.save();
    res.json(prayer);
  } catch (err) {
    res.status(500).json({ error: "Failed to save prayer" });
  }
});
app.put("/api/prayers/:id", async (req, res) => {
  try {
    const prayer = await PrayerRequest.findByIdAndUpdate(req.params.id, { answered: true }, { new: true });
    res.json(prayer);
  } catch (err) {
    res.status(500).json({ error: "Failed to update prayer" });
  }
});

// Church Events
app.get("/api/events", async (req, res) => {
  try {
    const events = await ChurchEvent.find().sort({ date: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch events" });
  }
});
app.post("/api/events", async (req, res) => {
  try {
    const event = new ChurchEvent(req.body);
    await event.save();
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: "Failed to save event" });
  }
});
app.delete("/api/events/:id", async (req, res) => {
  try {
    await ChurchEvent.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete event" });
  }
});

// Gallery
app.get("/api/gallery", async (req, res) => {
  try {
    const photos = await GalleryPhoto.find().sort({ _id: -1 });
    res.json(photos);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch gallery" });
  }
});
app.post("/api/gallery", async (req, res) => {
  try {
    const photo = new GalleryPhoto(req.body);
    await photo.save();
    res.json(photo);
  } catch (err) {
    res.status(500).json({ error: "Failed to upload photo" });
  }
});
app.delete("/api/gallery/:id", async (req, res) => {
  try {
    await GalleryPhoto.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete photo" });
  }
});

// Small Groups
app.get("/api/groups", async (req, res) => {
  try {
    const groups = await SmallGroup.find();
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch groups" });
  }
});
app.post("/api/groups", async (req, res) => {
  try {
    const group = new SmallGroup(req.body);
    await group.save();
    res.json(group);
  } catch (err) {
    res.status(500).json({ error: "Failed to create group" });
  }
});
app.delete("/api/groups/:id", async (req, res) => {
  try {
    await SmallGroup.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete group" });
  }
});

// Visitors
app.get("/api/visitors", async (req, res) => {
  try {
    const visitors = await Visitor.find().sort({ _id: -1 });
    res.json(visitors);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch visitors" });
  }
});
app.post("/api/visitors", async (req, res) => {
  try {
    const visitor = new Visitor(req.body);
    await visitor.save();
    res.json(visitor);
  } catch (err) {
    res.status(500).json({ error: "Failed to save visitor" });
  }
});

// Deacons
app.get("/api/deacons", async (req, res) => {
  try {
    const deacons = await Deacon.find();
    res.json(deacons);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch deacons" });
  }
});
app.post("/api/deacons", async (req, res) => {
  try {
    const deacon = new Deacon(req.body);
    await deacon.save();
    res.json(deacon);
  } catch (err) {
    res.status(500).json({ error: "Failed to save deacon" });
  }
});
app.delete("/api/deacons/:id", async (req, res) => {
  try {
    await Deacon.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete deacon" });
  }
});

// Songs/Videos
app.get("/api/songs", async (req, res) => {
  try {
    const songs = await Song.find().sort({ _id: -1 });
    res.json(songs);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch songs" });
  }
});
app.post("/api/songs", async (req, res) => {
  try {
    const song = new Song(req.body);
    await song.save();
    res.json(song);
  } catch (err) {
    res.status(500).json({ error: "Failed to save song" });
  }
});
app.delete("/api/songs/:id", async (req, res) => {
  try {
    await Song.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete song" });
  }
});

// Treasury
app.get("/api/treasury", async (req, res) => {
  try {
    const transactions = await Treasury.find().sort({ _id: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch treasury" });
  }
});
app.post("/api/treasury", async (req, res) => {
  try {
    const transaction = new Treasury(req.body);
    await transaction.save();
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ error: "Failed to save transaction" });
  }
});

// Elders
app.get("/api/elders", async (req, res) => {
  try {
    const elders = await Elder.find();
    res.json(elders);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch elders" });
  }
});
app.post("/api/elders", async (req, res) => {
  try {
    const elder = new Elder(req.body);
    await elder.save();
    res.json(elder);
  } catch (err) {
    res.status(500).json({ error: "Failed to save elder" });
  }
});
app.delete("/api/elders/:id", async (req, res) => {
  try {
    await Elder.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete elder" });
  }
});

// Pastors
app.get("/api/pastors", async (req, res) => {
  try {
    const pastors = await Pastor.find();
    res.json(pastors);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch pastors" });
  }
});
app.post("/api/pastors", async (req, res) => {
  try {
    const pastor = new Pastor(req.body);
    await pastor.save();
    res.json(pastor);
  } catch (err) {
    res.status(500).json({ error: "Failed to save pastor" });
  }
});
app.delete("/api/pastors/:id", async (req, res) => {
  try {
    await Pastor.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete pastor" });
  }
});

// Church Info (Contact details, etc.)
app.get("/api/churchinfo", async (req, res) => {
  try {
    const info = await ChurchInfo.find();
    res.json(info);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch church info" });
  }
});
app.post("/api/churchinfo", async (req, res) => {
  try {
    const { key, value } = req.body;
    let existing = await ChurchInfo.findOne({ key });
    if (existing) {
      existing.value = value;
      await existing.save();
    } else {
      existing = new ChurchInfo({ key, value });
      await existing.save();
    }
    res.json(existing);
  } catch (err) {
    res.status(500).json({ error: "Failed to save church info" });
  }
});

// Contact Form
app.post("/api/contact", (req, res) => {
  try {
    console.log("Contact form submission:", req.body);
    res.json({ message: "Received" });
  } catch (err) {
    res.status(500).json({ error: "Failed to process contact" });
  }
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));