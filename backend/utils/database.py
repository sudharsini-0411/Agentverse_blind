import os
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
MONGODB_DB = os.getenv("MONGODB_DB", "visionassist")

async_client: AsyncIOMotorClient = None
db = None

class MockCursor:
    def __init__(self, data):
        self.data = data
        self.idx = 0
    def sort(self, field, direction):
        return self
    def limit(self, l):
        self.data = self.data[:l]
        return self
    def __aiter__(self):
        return self
    async def __anext__(self):
        if self.idx < len(self.data):
            val = self.data[self.idx]
            self.idx += 1
            return val
        raise StopAsyncIteration

class MockCollection:
    def __init__(self, name):
        self.name = name
        self.documents = []
    async def create_index(self, keys, **kwargs):
        pass
    async def find_one(self, filter_dict):
        for doc in self.documents:
            match = True
            for k, v in filter_dict.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                return doc
        return None
    async def insert_one(self, doc):
        doc_copy = dict(doc)
        if "_id" not in doc_copy:
            doc_copy["_id"] = str(len(self.documents) + 1001)
        self.documents.append(doc_copy)
        class InsertResult:
            inserted_id = doc_copy["_id"]
        return InsertResult()
    async def update_one(self, filter_dict, update_dict):
        doc = await self.find_one(filter_dict)
        if doc and "$set" in update_dict:
            doc.update(update_dict["$set"])
    async def delete_many(self, filter_dict):
        self.documents = [d for d in self.documents if not all(d.get(k) == v for k, v in filter_dict.items())]
    def find(self, filter_dict=None):
        results = []
        filter_dict = filter_dict or {}
        for d in self.documents:
            match = True
            for k, v in filter_dict.items():
                if d.get(k) != v:
                    match = False
                    break
            if match:
                results.append(d)
        return MockCursor(results)

class MockDatabase:
    def __init__(self):
        self.users = MockCollection("users")
        self.conversations = MockCollection("conversations")
    def __getitem__(self, name):
        if name == "users":
            return self.users
        elif name == "conversations":
            return self.conversations
        return MockCollection(name)

async def connect_db():
    global async_client, db
    try:
        async_client = AsyncIOMotorClient(MONGODB_URL, serverSelectionTimeoutMS=2000)
        # Ping MongoDB server to verify connection
        await async_client.admin.command('ping')
        db = async_client[MONGODB_DB]
        await db.users.create_index("email", unique=True)
        await db.conversations.create_index([("user_id", 1), ("created_at", -1)])
        print(f"Connected to MongoDB: {MONGODB_DB}")
    except Exception as e:
        print(f"MongoDB connection warning: {e}. Fallback to in-memory database.")
        db = MockDatabase()

async def close_db():
    global async_client
    if async_client:
        async_client.close()
        print("MongoDB connection closed")

def get_db():
    return db

