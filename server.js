/*
Sandra GREN - grensandra@gmail.com
Reaching for grade 5

Project Web Dev Fun - 2025

Admininistrator login: admin
Administrator password: wdf#2025

- Some code in this project where generated with help of ChatGPT
- Images comes from the web and the source is written in the bottom of this page.

*/

//--- LOAD THE PACKAGES 
const express = require('express')                        // read the express library
const sqlite3 = require("sqlite3")
const { engine } = require('express-handlebars')        // load the handlebrs package for express
const bcrypt = require('bcrypt')
const session = require('express-session')
const connectSqlite3 = require('connect-sqlite3')

//--- DEFINE VARIABLES AND CONSTANTS
const port = 8080                                         // define the port
const app = express()       
// const adminPassword='wdf#2025'                         // create the express application
// const adminPassword='$2b$12$25Gb8b6YXJR5hNOzH6vmbeN1mbwaG.wMEK2bJTb2Kvhk7YsVgA2bG'

//--- DEFINE MIDDLEWARES
app.use(express.static('public'))
app.use(express.urlencoded({ extended: true}));
app.use(express.json());
app.engine('handlebars', engine({                        // initialize the engine to be handlebars
    helpers: {
        add: (a,b) => a + b,
        subtract: (a,b) => a - b,
        gt: (a,b) => a>b,
        lt: (a,b) => a<b,
        eq: (a,b) => { return a==b; }
    }
}))
app.set('view engine', 'handlebars')                    // set handlebars as the view engine
app.set('views', './views')                             // define the views directory to be ./views

const dbFile = 'my-project-db.sqlite3.db'
db = new sqlite3.Database(dbFile)

//--- STORE SESSIONS IN THE DATABASE
const SQLiteStore = connectSqlite3(session)     // Store sessions in the database

//--- DEFINE THE SESSION
app.use(session({
    store: new SQLiteStore({db: "session-db.db"}),
    "saveUninitialized": false,
    "resave": false,
    "secret": "This123Is@Another#456GreatSecret678%Sentence"
}))

// --- MAKE THE SESSION AVAILABLE IN ALL HANDLEBAR FILES AT ONCE!
app.use((req,res,next)=>{
    res.locals.session = req.session
    next()
})
//--- DEFINE THE ROUTES AND METHODS
app.get('/', (req, res) => {
    // res.sendFile(__dirname + '/views/html/index.html')
    res.render('home')
})

app.get('/authors', (req, res) => {
    // db.all("SELECT * FROM authors", (error, listOfAuthors) =>{
    //     if (error) {
    //         console.log("ERROR: ", error)
    //     } else {
    //         model = { authors: listOfAuthors }
    //         res.render('authors.handlebars', model)
    //     }
    // })

    // -- From chat gpt, pagination
    const pageSize = 4; // antal författare per sida
    const page = parseInt(req.query.page) || 1; // default sida 1
    const offset = (page - 1) * pageSize;

    // Hämta totalt antal authors
    db.get("SELECT COUNT(*) AS count FROM authors", (err, row) => {
        if (err) {
            console.log(err);
            return res.send("Error");
        }

        const totalAuthors = row.count;
        const totalPages = Math.ceil(totalAuthors / pageSize);

        // Hämta endast 3 authors per sida
        db.all("SELECT * FROM authors ORDER BY aid LIMIT ? OFFSET ?", [pageSize, offset], (error, listOfAuthors) => {
            if (error) {
                console.log(error);
                return res.send("Error");
            }

            // Skapa modellen för Handlebars
            const model = {
                authors: listOfAuthors,
                currentPage: page,
                totalPages: totalPages
            };

            res.render('authors.handlebars', model);
        });
    });
});


app.get('/books', (req, res) => {
    //     db.all("SELECT * FROM books", (error, listOfBooks) =>{
    //     if (error) {
    //         console.log("ERROR: ", error)
    //     } else {
    //         model = { books: listOfBooks }
    //         res.render('books.handlebars', model)
    //     }
    // })

    // const pageSize = 4; 
    // const page = parseInt(req.query.page) || 1;
    // const offset = (page - 1) * pageSize;

    // db.get("SELECT COUNT(*) AS count FROM books", (err, row) => {
    //     if (err) {
    //         console.log(err);
    //         return res.send("Error");
    //     }

    //     const totalBooks = row.count;
    //     const totalPages = Math.ceil(totalBooks / pageSize);

    //     db.all("SELECT * FROM books ORDER BY aid LIMIT ? OFFSET ?", [pageSize, offset], (error, listOfBooks) => {
    //         if (error) {
    //             console.log(error);
    //             return res.send("Error");
    //         }

    //         // Skapa modellen för Handlebars
    //         const model = {
    //             books: listOfBooks,
    //             currentPage: page,
    //             totalPages: totalPages
    //         };

    //         res.render('books.handlebars', model);
    //     });
    // });


    const pageSize = 4;
    const page = parseInt(req.query.page) || 1;
    const offset = (page - 1) * pageSize;

    // Totalt antal böcker
    db.get("SELECT COUNT(*) AS count FROM books", (err, row) => {
        if (err) return res.send("Error");

        const totalBooks = row.count;
        const totalPages = Math.ceil(totalBooks / pageSize);

        const sql = `
            SELECT 
                books.bid, 
                books.bname, 
                books.year, 
                books.img AS bookImg,
                authors.firstName, 
                authors.lastName
            FROM books
            INNER JOIN authors ON books.aid = authors.aid
            LIMIT ? OFFSET ?
        `;
        db.all(sql, [pageSize, offset], (error, listOfBooks) => {
            if (error) return res.send("Error");

            res.render('books.handlebars', {
                books: listOfBooks,
                currentPage: page,
                totalPages: totalPages
            });
        });
    });
});

app.get('/reviews', (req, res) => {
    // db.all("SELECT * FROM usersReviewsBooks", (error, listOfReviews) =>{
    //     if (error) {
    //         console.log("ERROR: ", error)
    //     } else {
    //         model = { usersReviewsBooks: listOfReviews }
    //         res.render('reviews.handlebars', model)
    //     }
    // })

    // const pageSize = 4;
    // const page = parseInt(req.query.page) || 1;
    // const offset = (page - 1) * pageSize;

    // // Totalt antal böcker
    // db.get("SELECT COUNT(*) AS count FROM usersReviewsBooks", (err, row) => {
    //     if (err) return res.send("Error");


    //     const totalReviews = row.count;
    //     const totalPages = Math.ceil(totalReviews / pageSize);

    //     const sql = `
    //         SELECT 
    //             usersReviewsBooks.rid, 
    //             usersReviewsBooks.stars, 
    //             usersReviewsBooks.date, 
    //             books.bname, 
    //             books.img AS bookImg,
    //             authors.firstName, 
    //             authors.lastName, 
    //             users.username
    //         FROM usersReviewsBooks
    //         INNER JOIN books ON usersReviewsBooks.bid = books.bid
    //         INNER JOIN authors ON books.aid = authors.aid
    //         INNER JOIN users ON usersReviewsBooks.uid = users.uid
    //         LIMIT ? OFFSET ?
    //     `;

    //     db.all(sql, [pageSize, offset], (error, listOfReviews) => {
    //         if (error) return res.send("Error");

    //         res.render('reviews.handlebars', {
    //             reviews: listOfReviews,
    //             currentPage: page,
    //             totalPages: totalPages
    //         });
    //     });
    // });


    const pageSize = 4;
    const page = parseInt(req.query.page) || 1;
    const offset = (page - 1) * pageSize;

    db.get("SELECT COUNT(*) AS count FROM usersReviewsBooks", (err, row) => {
        if (err) return res.send("Error");
        const totalReviews = row.count;
        const totalPages = Math.ceil(totalReviews / pageSize);

        // -- Got some help from chatGPT for the inner joins 
        const sql = `
            SELECT 
                usersReviewsBooks.rid, 
                usersReviewsBooks.stars, 
                usersReviewsBooks.date, 
                books.bname, 
                books.img AS bookImg,
                authors.firstName, 
                authors.lastName, 
                users.username
            FROM usersReviewsBooks
            INNER JOIN books ON usersReviewsBooks.bid = books.bid
            INNER JOIN authors ON books.aid = authors.aid
            INNER JOIN users ON usersReviewsBooks.uid = users.uid
            LIMIT ? OFFSET ?
        `;

        db.all(sql, [pageSize, offset], (error, listOfReviews) => {
            if (error) return res.send("Error");

            res.render('reviews.handlebars', {
                usersReviewsBooks: listOfReviews,
                currentPage: page,
                totalPages: totalPages
            });
        });
    });

})

app.get('/contact', (req, res) => {
    res.render('contact')
})

//--- LOGIN FORM
app.get('/login', (req, res) => {
    res.render('login')
})

//--- LOGIN PROCESSING
app.post('/login', (req, res) => {
    // the treatment of the data recived from the client form
    console.log(`Here comes the data recieved from the form on the client: ${req.body.un} - ${req.body.pw}`)
    db.get('SELECT * FROM users WHERE username=?', [req.body.un], (err,theUser)=> {
        if(err) {
            console.log('Error in login')
            model = {error: "Error in login"}
            res.render('login', model)
        }
        else {
            console.log(JSON.stringify(theUser))
            if (typeof theUser !== "undefined") {
                bcrypt.compare(req.body.pw, theUser.password, (err,result) => {
                    if (err) {
                        console.log('Error in password comparison')
                        model = {error: "Error in password comparison"}
                        res.render('login', model)
                    }
                    else if (result) {
                        req.session.isLoggedIn=true
                        req.session.un=theUser.username
                        req.session.isAdmin=(theUser.isAdmin=='y')
                        console.log('---> SESSION INFORMATION: ', JSON.stringify(req.session))
                        res.redirect('/')
                    } else {
                        console.log('Error in password comparison')
                        model = {error: "Error in password comparison"}
                        res.render('login', model)                        
                    }
                
            })
            } else {
                console.log('Error in login')
                model = {error: "Error in login"}
                res.render('login', model)
            }
        }
    })
})

app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.log("Error while destroying the session: ", err)
            res.redirect('/')
        } else {
            console.log('Logged out..')
            res.redirect('/')
        }
    })
})

app.get('/users', (req,res)=> {
    db.all('SELECT * FROM users', (err, theUsers) => {
        if (err) {
            console.log("Error while loading the users from the db ", err)
            res.redirect('/')
        } else {
            res.render('users', { users: theUsers})
        }

    })
})

app.get('/users/new', (req, res) => {
    if (req.session.isAdmin){
        db.all('SELECT * FROM users', (err, users) => {
            if (err) {
                console.error(err.message)
                const model = { error: "Error loading users"}
                res.render('home', model)
            } else {
                res.render('form-users', {users})
            }
        })
    } else {
        const model = { error: "You must be logged in as admin to create a new user"}
        res.render('login', model)
    }
})

app.post('/users/new', (req,res)=>{
    const {uid, username, password} = req.body
    const isAdmin = req.body.isAdmin ? "y" : "n"

    if (req.session.isAdmin) {
        bcrypt.hash(password, 12, (err, hashedPassword)=> {
            if (err) {
                console.error(err)
                const model = { error: "Error while hashing password"}
                res.render('home', model)
            }
        
            db.run ('INSERT INTO users (uid, username, password, isAdmin) VALUES (?, ?, ? , ?)', [uid, username, hashedPassword, isAdmin], (err)=> {
                if(err) {
                    console.error(err.message);
                    const model = { error: "Error inserting the new user into the database." }
                    res.render('home', model);
                } else {
                    console.log('New user added!')
                    res.redirect('/users')
                }
            })
        })
    } else {
        const model = { error: "You must be logged in as admin to create a new project." }
        res.render('login', model)
    }
})

app.get('/users/modify/:userid', (req, res) => {
    let myUid = req.params.userid

    if (req.session.isAdmin) {
        db.get('SELECT * FROM users WHERE uid =?', [myUid], (err, user) => {
            if (err) {
                console.error(err.message)
                const model = { error: "Error retrieving user from db"}
                res.render('home', model)
            } else {
                res.render('form-users', {user})
            }
        })
    } else {
        const model = { error: "You must be logged in as admin to create a new project." }
        res.render('login', model)
    }
})


app.post ('/users/modify/:userid', (req, res)=>{
    let myUid = req.params.userid
    const { username, password } = req.body
    const isAdmin = req.body.isAdmin ? 'y' : 'n'

    if (req.session.isAdmin) {
        if (password && password.trim() !== "") {
            bcrypt.hash(password, 12, (err, hashedPassword)=>{
                if (err) {
                    console.error(err)
                    const model = { error: "Error while hashing password"}
                    res.render('home', model)
                }

                db.run ('UPDATE users SET username =?, password =?, isAdmin =? WHERE uid =?', [username, hashedPassword, isAdmin, myUid], (err) => {
                    if (err) {
                        console.error(err.message)
                        const model = { error: "Error updating the user in the db"}
                        res.render('home', model)
                    }
                        console.log('User updated successfully')
                        res.redirect('/users')
                })
            })
        } else {
            db.run('UPDATE users SET username =?, isAdmin =? WHERE uid=?', [username, isAdmin, myUid], (err) => {
                if (err) {
                    console.error(err.message)
                    const model = { error: "Error updating the user in the db"}
                    res.render('home', model)
                }
                console.log('User updated successfully')
                res.redirect('/users')
            })
        }
    } else {
        const model = { error: "You must be logged in as admin to modify a book"}
        res.render('login', model)
    }
})

app.post('/users/delete/:userid' , (req, res)=>{
    if (req.session.isAdmin) {
        const myUid = req.params.userid
        
        db.run('DELETE FROM users WHERE uid = ?', [myUid], (err)=>{
            if (err){
                console.error(err.message)
                const model = { error: "Error deleting the user from the db"}
                res.render('home', model)
            } else {
                console.log("The user was successfully deleted")
                res.redirect('/users')
            }
        })
    } else {
        const model = { error: "You must be logged in as admin to modify a book"}
        res.render('login', model)
    }
})

app.get('/books/new', (req,res)=>{
    if (req.session.isAdmin) {
        db.all('SELECT aid, firstName, lastName FROM authors', (err,authors)=> {
            if (err) {
                console.error(err.message)
                const model = { error: "Error loading authors"}
                res.render('home', model)
            } else {
                res.render('form-books', {authors})
            }
        })
    } else {
        const model = { error: "You must be logged in as admin to create a new book"}
        res.render('login', model)
    }
    
})

   

app.post('/books/new', (req, res) => {
    // the treatment of the data received from the client form
    console.log(`Here comes the data received from the form on the client: ${JSON.stringify(req.body)} `)
    const { aid, bname, year, img, desc } = req.body
    if (req.session.isAdmin) {
        db.run('INSERT INTO books (aid, bname, year, img, desc) VALUES (?, ?, ?, ?, ?)', [aid, bname, year, img, desc], (err) => {
            if (err) {
                console.error(err.message);
                const model = { error: "Error inserting the new book into the database." }
                res.render('home', model);
            } else {
                console.log('New book added!')
                res.redirect('/')
            }
        });
    } else {
        model = { error: "You must be logged in as admin to create a new project." }
        res.render('login', model)
    }
})


app.get('/books/:bookid', (req, res) => {
    let myBid = req.params.bookid

    const sql = `
        SELECT books.*, authors.firstname, authors.lastname
        FROM books
        INNER JOIN authors ON books.aid = authors.aid
        WHERE books.bid = ?
        `;

    db.get(sql, [myBid], (err,theBook)=> {
        if (err) {
            console.error(err.message);
            const model = {error: "Error retrieving the books from the database"}
            res.render('one-book', model);

        } else {
            console.log(`---> Books: ${JSON.stringify(theBook)}`);
            const model = {b: theBook};
            res.render('one-book', model);
        }
    })
})


app.get('/books/modify/:bookid', (req, res) => {
    let myBid = req.params.bookid

    if (req.session.isAdmin) {
        db.all('SELECT aid, firstName, lastName FROM authors', (err, authors) => {
            if (err) {
                console.error(err.message)
                const model = { error: "Error retrieving authors from db"}
                return res.render('home', model)
            }
            db.get('SELECT * FROM books WHERE bid =?', [myBid], (err,book)=>{
                if (err) {
                    console.error(err.message)
                    const model = { error: "Error retrieving books from db"}
                    return res.render('home', model)
                }
                
                if (!book) {
                    return res.render('home', {error: "Book not found"} )
                }
                res.render('form-books', {authors, b:book, selectedAid: book.aid})
            })
        })
    } else { 
        const model = { error: "You muste be logged in as admin to modify a book"}
        res.render('login', model)
    }
})

app.post ('/books/modify/:bookid', (req, res)=>{
    let myBid = req.params.bookid

    console.log(`Here comes the data received from the form on the client: ${JSON.stringify(req.body)}`)
    const { aid, bname, year, img, desc} = req.body
    if (req.session.isAdmin) {
        db.run ('UPDATE books SET aid =?, bname =?, year =?, img =?, desc=? WHERE bid =?', [aid, bname, year, img, desc, myBid], (err) => {
            if (err) {
                console.error(err.message)
                const model = { error: "Error updating the book in the db"}
                res.render('home', model)
            } else {
                console.log('Book updated successfully')
                res.redirect('/')
            }
        })
    } else {
        const model = { error: "You must be logged in as admin to modify a book"}
        res.render('login', model)
    }
})

app.post('/books/delete/:bookid', (req,res)=>{
    let myBid = req.params.bookid

    if (req.session.isAdmin){
        db.run('DELETE FROM books WHERE bid=?', [myBid], (err)=> {
            if (err) {
                console.log(err.message);
                console.log("Error deleting the book from the database")
                res.redirect('/');
            } else {
                console.log("The book was deleted")
                res.redirect('/')
            }
        })
    } else {
        model = { error: "You must be logged in as admin to delete a book"}
        res.render('/login', model)
    }
})


app.listen(port,() => {
    // initTableAuthors(db)
    // initTableBooks(db)
    // initTableUsers(db)
    // initTableUsersReviewsBooks(db)
    //hashPassword("wdf#2025", 12); // hash the password "wdf#2025"
    console.log(`Server up and running on http://localhost:${port}...`)
})


///--- CONNECT TO DATABASE


function initTableAuthors(mydb) {

    //Model for Authors

    const authors = [

        { "aid": "1", "firstName": "Sarah", "lastName": "J.Maas", "img": "img/Sarah-J-Maas,jpg" },
        { "aid": "2", "firstName": "Rebecca", "lastName": "Yarros", "img": "img/Rebecca-Yarros.jpg" },
        { "aid": "3", "firstName": "Jennifer", "lastName": "L.Armentrout", "img": "img/Jennifer-L-Armentrout.jpg" },
        { "aid": "4", "firstName": "Holly", "lastName": "Black", "img": "img/Holly-Black.jpg" },
        { "aid": "5", "firstName": "Carrissa", "lastName": "Broadbent", "img": "img/Carrissa-Broadbent.jpg" },
    ]

    //Create table authors at startup

    db.run("CREATE TABLE authors (aid INTEGER PRIMARY KEY AUTOINCREMENT, firstName TEXT NOT NULL, lastName TEXT NOT NULL, img TEXT NOT NULL)", (error) => {
        if (error) {
            console.log("ERROR: ", error)
        } else {
            console.log("--> Table projects created!")

            //Insert authors
            authors.forEach((oneAuthor) => {
                db.run("INSERT INTO authors (aid, firstName, lastName, img) VALUES (?, ?, ?, ?)",
                    [oneAuthor.aid, oneAuthor.firstName, oneAuthor.lastName, oneAuthor.img], (error) => {
                        if (error) {
                            console.log("ERROR: ", error)
                        } else {
                            console.log("Line added into the author table!")
                        }
                    })
            })
        }
    })
}


function initTableBooks(mydb) {
    //Model for Books

    const books = [

        { "bid": "1", "aid": "1", "bname": "A Court of Thorns and Roses", "year": "2015", "img": "img/A-Court-of-Thorns-and-Roses.jpg" },
        { "bid": "2", "aid": "2", "bname": "Fourth Wing", "year": "2023", "img": "img/Fourth-Wing.jpg" },
        { "bid": "3", "aid": "3", "bname": "From Blood and Ash", "year": "2020", "img": "img/From-Blood-and-Ash.jpg" },
        { "bid": "4", "aid": "3", "bname": "A Shadow in the Ember", "year": "2021", "img": "img/A-Shadow-in-the-Ember.jpg" },
        { "bid": "5", "aid": "1", "bname": "Throne of Glass", "year": "2012", "img": "img/Throne-of-Glass.jpg" },
    ]

    //Create table books at startup

    db.run("CREATE TABLE books (bid INTEGER PRIMARY KEY AUTOINCREMENT, aid INTEGER, bname TEXT NOT NULL, year INTEGER, img TEXT NOT NULL, FOREIGN KEY (aid) REFERENCES authors(aid))", (error) => {
        if (error) {
            console.log("ERROR: ", error)
        } else {
            console.log("--> Table projects created!")

            //Insert books
            books.forEach((oneBook) => {
                db.run("INSERT INTO books (bid, aid, bname, year, img) VALUES (?, ?, ?, ?, ?)",
                    [oneBook.bid, oneBook.aid, oneBook.bname, oneBook.year, oneBook.img], (error) => {
                        if (error) {
                            console.log("ERROR: ", error)
                        } else {
                            console.log("Line added into the books table!")
                        }
                    })
            })
        }
    })
}

function initTableUsers(mydb) {

    //Model for Users

    const users = [

        { "uid": "1", "username": "admin", "password": "wdf#2025", "isAdmin": "y" },
        { "uid": "2", "username": "Sandra", "password": "123", "isAdmin": "n" },
        { "uid": "3", "username": "Matilda", "password": "hej", "isAdmin": "n" },
        { "uid": "4", "username": "Pontus", "password": "hejsan", "isAdmin": "n" },
        { "uid": "5", "username": "Peter", "password": "pw", "isAdmin": "n" },
    ]

    //Create table users at startup

    db.run("CREATE TABLE users (uid INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL, password TEXT NOT NULL, isAdmin TEXT NOT NULL)", (error) => {
        if (error) {
            console.log("ERROR: ", error)
        } else {
            console.log("--> Table projects created!")

            //Insert users
            users.forEach((oneUser) => {
                db.run("INSERT INTO users (uid, username, password, isAdmin) VALUES (?, ?, ?, ?)",
                    [oneUser.uid, oneUser.username, oneUser.password, oneUser.isAdmin], (error) => {
                        if (error) {
                            console.log("ERROR: ", error)
                        } else {
                            console.log("Line added into the users table!")
                        }
                    })
            })
        }
    })
}

function initTableUsersReviewsBooks(mydb) {

    //Model for UsersReviewsBooks

    const usersReviewsBooks = [

        { "rid": "1", "bid": "1", "uid": "2", "stars": "4", "date": "2025-01-20" },
        { "rid": "2", "bid": "2", "uid": "3", "stars": "5", "date": "2025-03-01" },
        { "rid": "3", "bid": "2", "uid": "2", "stars": "4", "date": "2025-03-05" },
        { "rid": "4", "bid": "3", "uid": "5", "stars": "3", "date": "2025-05-29" },
        { "rid": "5", "bid": "4", "uid": "3", "stars": "2", "date": "2025-07-14" },

    ]

    // -- DELETED TABLE IT GOT WRONG

    // db.run("DROP TABLE usersReviewsBooks", (error) => {
    // 	if (error) {
    // 		console.log("ERROR: ", error)
    // 	} else {
    // 		console.log("--> Table projects deleted!")
    //     }
    // })

    //Create table usersReviewsBooks at startup

    db.run("CREATE TABLE usersReviewsBooks (rid INTEGER PRIMARY KEY AUTOINCREMENT, bid INTEGER, uid INTEGER, stars INTEGER, date DATE, FOREIGN KEY (bid) REFERENCES books(bid), FOREIGN KEY (uid) REFERENCES users(uid))", (error) => {
        if (error) {
            console.log("ERROR: ", error)
        } else {
            console.log("--> Table projects created!")

            //Insert users
            usersReviewsBooks.forEach((oneReview) => {
                db.run("INSERT INTO usersReviewsBooks (rid, bid, uid, stars, date) VALUES (?, ?, ?, ?, ?)",
                    [oneReview.rid, oneReview.bid, oneReview.uid, oneReview.stars, oneReview.date], (error) => {
                        if (error) {
                            console.log("ERROR: ", error)
                        } else {
                            console.log("Line added into the usersReviewsBooks table!")
                        }
                    })
            })
        }
    })
}

function hashPassword(pw, saltRounds) {
    bcrypt.hash(pw, saltRounds, function(err, hash) {
        if(err) {
            console.log('----> Error hashing password: ', err);
        } else {
            console.log(`----> Hashed password: ${hash}`);
        }
    })
}


/*
Links to all my photos:
All books img are from Amazon.com
https://pngtree.com/free-backgrounds
https://www.threads.com/@tinamarsbooks/post/DIeogWnTT1s/stunning-evil-queen-of-vampires
https://www.facebook.com/photo/?fbid=541606107337446&set=a.208130117351715
https://marsallyonliteraryagency.com/jennifer-l-armentrout/
https://shereads.com/rebecca-yarros-dishes-on-onyx-storm-her-life-and-the-fourth-wing-roller-coaster/
https://www.instagram.com/p/C0RyH6cuXLI/?utm_source=ig_web_copy_link
https://cooltext.com/
https://www.hachettebookgroup.com/imprint/basic-books-group/

inspiration from:
https://www.w3schools.com/
https://chatgpt.com/
*/
