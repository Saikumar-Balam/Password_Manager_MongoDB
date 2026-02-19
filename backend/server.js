// const express = require('express')
// const {MongoClient} = require('mongodb')
// const bodyparser = require('body-parser')
// const dotenv = require('dotenv')
// const cors = require('cors')
// dotenv.config()

// // Connection URL
// const url = "mongodb://localhost:27017/"
// const client = new MongoClient(url)

// // Database Name
// const dbName = 'passop'
// const app = express()
// const port = 3000

// app.use(bodyparser.json())
// app.use(cors())

// client.connect()

// // get all the passwords
// app.get('/', async(req, res) => {
//     const db = client.db(dbName)
//     const collection = db.collection('passwords')
//     const findResult = await collection.find({}).toArray()
//     res.json(findResult)
// })

// // Save a password
// app.post('/', async(req, res) => {
//     const password = req.body
//     const db = client.db(dbName)
//     const collection = db.collection('passwords')
//     const findResult = await collection.insertOne(password)
//     res.send({success:true, result: findResult})
// })

// // Delete a password by id

// app.delete('/', async(req,res)=>{
//     const password = req.body
//     const db = client.db(dbName)
//     const collection = db.collection('passwords')
//     const findResult = await collection.deleteOne(password)
//     res.send({success:true, result: findResult})
// })

// app.listen(port, () => {
//   console.log(`Example app listening on http://localhost:${port}`)
// })

const express = require('express')
const { MongoClient, ObjectId } = require('mongodb')
const bodyparser = require('body-parser')
const dotenv = require('dotenv')
const cors = require('cors')
const bcrypt = require('bcrypt')

dotenv.config()

const url = "mongodb://localhost:27017/"
const client = new MongoClient(url)

const dbName = 'passop'
const app = express()
const port = 3000

app.use(bodyparser.json())
app.use(cors())

client.connect()

// get all passwords (DO NOT send raw passwords)
app.get('/', async (req, res) => {
    const db = client.db(dbName)
    const collection = db.collection('passwords')

    const passwords = await collection
        .find({})
        .project({ password: 0 }) // hides password field
        .toArray()

    res.json(passwords)
})

// Save a password (HASH before saving)
app.post('/', async (req, res) => {
    const { username, password, site } = req.body

    const db = client.db(dbName)
    const collection = db.collection('passwords')

    const saltRounds = 10
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    const newEntry = {
        username,
        site,
        password: hashedPassword,
        createdAt: new Date()
    }

    const result = await collection.insertOne(newEntry)

    res.send({ success: true, result })
})

// Delete by ID (safer than deleting by body)
app.delete('/:id', async (req, res) => {
    const db = client.db(dbName)
    const collection = db.collection('passwords')

    const result = await collection.deleteOne({
        _id: new ObjectId(req.params.id)
    })

    res.send({ success: true, result })
})

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
})

