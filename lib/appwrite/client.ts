"use client";

import { Client, Account, Databases, Storage } from "appwrite";

let _client: Client | null = null;

function getClient() {
  if (!_client) {
    const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
    const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

    if (!endpoint || !projectId) {
      throw new Error("Missing NEXT_PUBLIC_APPWRITE_ENDPOINT or NEXT_PUBLIC_APPWRITE_PROJECT_ID.");
    }

    _client = new Client().setEndpoint(endpoint).setProject(projectId);
  }

  return _client;
}

export function getAccount() {
  return new Account(getClient());
}

export function getDatabases() {
  return new Databases(getClient());
}

export function getStorage() {
  return new Storage(getClient());
}

export { ID, Query } from "appwrite";
