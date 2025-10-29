"use client";
import React, { useEffect, useState } from "react";
import { seed, bookMemberRoles, bookMemberStatus } from "@/lib/data";
import BooksManagement from "@/components/BooksManagement";
import CreateBookModal from "@/components/CreateBookModal";
import { defaultSettings } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type BookType = "personal" | "trip" | "project" | "business";

interface User { id: string; name: string; email: string; createdAt?: string; }
interface Book {
  id: string; name: string; type: BookType; currency: string; timezone: string;
  createdBy: string; createdAt: string; archivedAt?: string | null;
}
interface BookMember {
  bookId: string; userId: string; role: "owner" | "admin" | "editor" | "viewer"; 
  status: "active" | "invited"; createdAt: string;
}

export default function BooksPage() {
  const [activeUser, setActiveUser] = useState<User>(seed.users[0]);
  const [books, setBooks] = useState<Book[]>(seed.books as Book[]);
  const [bookMembers, setBookMembers] = useState<BookMember[]>(seed.bookMembers as BookMember[]);
  const [activeBookId, setActiveBookId] = useState<string>(seed.books[0].id);
  const [newBookOpen, setNewBookOpen] = useState(false);

  // Load from localStorage
  useEffect(() => {
    try {
      const b = JSON.parse(localStorage.getItem("ebm:books") || "null");
      const bm = JSON.parse(localStorage.getItem("ebm:bookMembers") || "null");
      const au = JSON.parse(localStorage.getItem("ebm:activeUser") || "null");
      const ab = localStorage.getItem("ebm:activeBookId");
      if (b) setBooks(b);
      if (bm) setBookMembers(bm);
      if (au) setActiveUser(au);
      if (ab) setActiveBookId(ab);
    } catch {}
  }, []);

  // Save to localStorage
  useEffect(() => { localStorage.setItem("ebm:books", JSON.stringify(books)); }, [books]);
  useEffect(() => { localStorage.setItem("ebm:bookMembers", JSON.stringify(bookMembers)); }, [bookMembers]);
  useEffect(() => { localStorage.setItem("ebm:activeUser", JSON.stringify(activeUser)); }, [activeUser]);
  useEffect(() => { localStorage.setItem("ebm:activeBookId", activeBookId); }, [activeBookId]);

  const createBook = (b: Omit<Book, "id" | "createdAt" | "createdBy">) => {
    const id = Math.random().toString(36).slice(2);
    const newBook: Book = { ...b, id, createdAt: new Date().toISOString(), createdBy: activeUser.id };
    setBooks(prev => [...prev, newBook]); 
    setActiveBookId(id);
    setBookMembers(prev => [...prev, {
      bookId: id,
      userId: activeUser.id,
      role: bookMemberRoles.OWNER,
      status: bookMemberStatus.ACTIVE,
      createdAt: new Date().toISOString()
    }]);
    setNewBookOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header activePage="books" showNavigation={false} />
      
      <main className="flex-1 pb-20 md:pb-0">
        <div className="mx-auto w-full px-4 py-4 md:max-w-7xl md:p-8">
          <BooksManagement
            activeUser={activeUser}
            books={books}
            bookMembers={bookMembers}
            activeBookId={activeBookId}
            onBooksChange={setBooks}
            onBookMembersChange={setBookMembers}
            onActiveBookChange={setActiveBookId}
            onNewBookClick={() => setNewBookOpen(true)}
          />
        </div>
        <CreateBookModal 
          open={newBookOpen} 
          onClose={() => setNewBookOpen(false)} 
          onCreate={createBook}
          defaultCurrency={books.find(b => b.id === activeBookId)?.currency || defaultSettings.defaultCurrency}
          defaultTimezone={books.find(b => b.id === activeBookId)?.timezone || defaultSettings.defaultTimezone}
        />
      </main>
      
      <Footer />
    </div>
  );
}

