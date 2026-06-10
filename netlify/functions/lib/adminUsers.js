const crypto = require('crypto');
const blobs = require('./blobs');

const STORE = 'admin-users';
const KEY = 'list';

function hashPassword(password, salt) {
  return crypto.createHash('sha256').update(salt + ':' + password).digest('hex');
}

function generateSalt() {
  return crypto.randomBytes(16).toString('hex');
}

async function list() {
  try {
    return (await blobs.store(STORE).get(KEY, { type: 'json' })) || [];
  } catch (e) {
    return [];
  }
}

async function create({ username, password, tabs }) {
  if (!username || typeof username !== 'string' || !/^[a-zA-Z0-9_.-]{2,32}$/.test(username)) {
    throw new Error('Логин должен содержать 2-32 символа: буквы, цифры, _ . -');
  }
  const users = await list();
  if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
    throw new Error('Администратор с таким логином уже существует');
  }
  const salt = generateSalt();
  const hash = hashPassword(password, salt);
  const user = {
    id: crypto.randomBytes(8).toString('hex'),
    username,
    hash,
    salt,
    tabs: Array.isArray(tabs) ? tabs : [],
    createdAt: Date.now(),
  };
  users.push(user);
  await blobs.store(STORE).setJSON(KEY, users);
  return { id: user.id, username: user.username, tabs: user.tabs, createdAt: user.createdAt };
}

async function remove(id) {
  let users = await list();
  const before = users.length;
  users = users.filter(u => u.id !== id);
  if (users.length === before) throw new Error('Администратор не найден');
  await blobs.store(STORE).setJSON(KEY, users);
}

async function verify(username, password) {
  const users = await list();
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
  if (!user) return null;
  const expected = hashPassword(password, user.salt);
  let match = false;
  try {
    match = crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(user.hash, 'hex'));
  } catch (e) {
    return null;
  }
  if (!match) return null;
  return { id: user.id, username: user.username, tabs: user.tabs };
}

module.exports = { list, create, remove, verify };
