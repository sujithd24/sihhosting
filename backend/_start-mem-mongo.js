const { MongoMemoryServer } = require('mongodb-memory-server');

(async () => {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri('alumni');
  console.log('MONGO_URI_READY:' + uri);
  process.on('SIGTERM', async () => {
    await mongod.stop();
    process.exit(0);
  });
})();
