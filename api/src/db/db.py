import os
from pymongo import MongoClient
from mongoengine import connect, disconnect
from dotenv import load_dotenv

load_dotenv()

DB_URI = os.getenv("DB_URI")
if not DB_URI:
    raise RuntimeError("DB_URI is not set (check your .env)")

client = MongoClient(DB_URI, uuidRepresentation="standard")
db = client["Cluster0"]

try:
    disconnect(alias="default")
except Exception:
    pass

connect(
    db="condense",
    host=DB_URI,
    alias="default",
    uuidRepresentation="standard",
)

def get_db():
    return db

def get_collection(name):
    return db[name]

