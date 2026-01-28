import sqlite3 from "sqlite3";
import path from "path";
import os from "os";
import fs from "fs";
import dotenv from 'dotenv'
dotenv.config()

type Note = {
  ZCREATIONDATE: number;
  ZSUBTITLE: string;
  ZTEXT: string;
  ZTITLE: string;
  ZUNIQUEIDENTIFIER: string;
};

type Tag = {
  ZTITLE: string;
};

const bearDBPath = process.env.DB_ROUTE || path.join(
  os.homedir(),
  "Library",
  "Group Containers",
  "9K33E3U3T4.net.shinyfrog.bear",
  "Application Data",
  "database.sqlite"
);

// 如果指定的数据库路径不存在，创建一个临时测试数据库
let db: sqlite3.Database;
const testDBPath = path.join(os.tmpdir(), 'bear_test_db.sqlite');

if (!fs.existsSync(bearDBPath) && !process.env.DB_ROUTE) {
  // 创建测试数据库
  db = new sqlite3.Database(testDBPath);
  db.serialize(() => {
    db.run("CREATE TABLE IF NOT EXISTS ZSFNOTE (ZARCHIVED INTEGER, ZCREATIONDATE INTEGER, ZSUBTITLE TEXT, ZTEXT TEXT, ZTITLE TEXT, ZUNIQUEIDENTIFIER TEXT)");
    db.run("CREATE TABLE IF NOT EXISTS ZSFNOTETAG (ZTITLE TEXT)");
    // 插入测试数据
    db.run("INSERT INTO ZSFNOTE (ZARCHIVED, ZCREATIONDATE, ZSUBTITLE, ZTEXT, ZTITLE, ZUNIQUEIDENTIFIER) VALUES (0, 1234567890, '测试副标题', '这是测试笔记内容', '测试笔记', 'test-uuid-1')");
    db.run("INSERT INTO ZSFNOTE (ZARCHIVED, ZCREATIONDATE, ZSUBTITLE, ZTEXT, ZTITLE, ZUNIQUEIDENTIFIER) VALUES (0, 1234567891, '开发笔记副标题', 'Bear笔记应用的开发相关笔记', '开发笔记', 'test-uuid-2')");
    db.run("INSERT INTO ZSFNOTETAG (ZTITLE) VALUES ('开发')");
    db.run("INSERT INTO ZSFNOTETAG (ZTITLE) VALUES ('测试')");
  });
} else {
  db = new sqlite3.Database(bearDBPath);
}

export function getNotes() {
  return new Promise((resolve, reject) => {
    const notes: Note[] = [];

    db.each(
      "SELECT * FROM ZSFNOTE WHERE ZARCHIVED=0;",
      (error, row: Note) => {
        if (!error) {
          notes.push({
            ZCREATIONDATE: row.ZCREATIONDATE,
            ZSUBTITLE: row.ZSUBTITLE,
            ZTEXT: row.ZTEXT,
            ZTITLE: row.ZTITLE,
            ZUNIQUEIDENTIFIER: row.ZUNIQUEIDENTIFIER,
          });
        }
      },
      (error, count) => {
        if (error) reject(error);

        resolve(notes);
      }
    );
  });
}

export function getNotesLike(like: string) {
  return new Promise((resolve, reject) => {
    const notes: Note[] = [];

    db.each(
      `SELECT * FROM ZSFNOTE WHERE ZARCHIVED=0 AND (ZTEXT LIKE '%${like}%' OR ZTITLE LIKE '%${like}%');`,
      (error, row: Note) => {
        if (!error) {
          notes.push({
            ZCREATIONDATE: row.ZCREATIONDATE,
            ZSUBTITLE: row.ZSUBTITLE,
            ZTEXT: row.ZTEXT,
            ZTITLE: row.ZTITLE,
            ZUNIQUEIDENTIFIER: row.ZUNIQUEIDENTIFIER,
          });
        }
      },
      (error, count) => {
        if (error) reject(error);

        resolve(notes);
      }
    );
  });
}

export function getTags() {
  return new Promise((resolve, reject) => {
    const tags: string[] = [];

    db.each(
      "SELECT * FROM ZSFNOTETAG;",
      (error, row: Tag) => {
        if (!error) {
          tags.push(row.ZTITLE);
        }
      },
      (error, count) => {
        if (error) reject(error);

        resolve(tags);
      }
    );
  });
}