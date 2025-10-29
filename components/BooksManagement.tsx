"use client";
import React, { useState } from "react";
import Card from "./Card";
import InitialsAvatar from "./InitialsAvatar";
import { seed, bookMemberRoles, bookMemberStatus } from "@/lib/data";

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

interface BooksManagementProps {
  activeUser: User;
  books: Book[];
  bookMembers: BookMember[];
  activeBookId: string;
  onBooksChange: (books: Book[]) => void;
  onBookMembersChange: (members: BookMember[]) => void;
  onActiveBookChange: (bookId: string) => void;
  onNewBookClick: () => void;
}

export default function BooksManagement({
  activeUser,
  books,
  bookMembers,
  activeBookId,
  onBooksChange,
  onBookMembersChange,
  onActiveBookChange,
  onNewBookClick
}: BooksManagementProps) {
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [editingName, setEditingName] = useState("");
  const [showMembers, setShowMembers] = useState<string | null>(null);
  const [invitingMember, setInvitingMember] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"editor" | "viewer">("editor");

  const handleRenameStart = (book: Book) => {
    setEditingBook(book);
    setEditingName(book.name);
  };

  const handleRenameSave = () => {
    if (editingBook && editingName.trim()) {
      onBooksChange(books.map(b => b.id === editingBook.id ? { ...b, name: editingName.trim() } : b));
      setEditingBook(null);
      setEditingName("");
    }
  };

  const handleRenameCancel = () => {
    setEditingBook(null);
    setEditingName("");
  };

  const handleDeleteBook = (bookId: string) => {
    if (confirm("Are you sure you want to delete this book? This will remove all transactions.")) {
      onBooksChange(books.filter(b => b.id !== bookId));
      onBookMembersChange(bookMembers.filter(bm => bm.bookId !== bookId));
      if (activeBookId === bookId && books.length > 1) {
        onActiveBookChange(books[0].id);
      }
    }
  };

  const handleAddMember = (bookId: string) => {
    if (inviteEmail.trim()) {
      const user = seed.users.find(u => u.email === inviteEmail.trim());
      if (user && !bookMembers.find(bm => bm.bookId === bookId && bm.userId === user.id)) {
        onBookMembersChange([...bookMembers, {
          bookId,
          userId: user.id,
          role: inviteRole,
          status: bookMemberStatus.ACTIVE,
          createdAt: new Date().toISOString()
        }]);
        setInviteEmail("");
        setInvitingMember(null);
      }
    }
  };

  const handleRemoveMember = (bookId: string, userId: string) => {
    onBookMembersChange(bookMembers.filter(bm => !(bm.bookId === bookId && bm.userId === userId)));
  };

  const handleUpdateMemberRole = (bookId: string, userId: string, role: "owner" | "admin" | "editor" | "viewer") => {
    onBookMembersChange(bookMembers.map(bm => 
      bm.bookId === bookId && bm.userId === userId ? { ...bm, role } : bm
    ));
  };

  const getUserForBook = (userId: string) => seed.users.find(u => u.id === userId);
  const isBookOwner = (book: Book) => book.createdBy === activeUser.id;
  const currentUserMember = (bookId: string) => bookMembers.find(bm => bm.bookId === bookId && bm.userId === activeUser.id);

  return (
    <div className="space-y-6">
      <Card>
        <div className="mb-6 flex items-center justify-between">
          <div className="text-2xl font-semibold text-slate-800">Books Management</div>
          <button
            onClick={onNewBookClick}
            className="rounded-2xl bg-bottle-green px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all"
          >
            + New Book
          </button>
        </div>
        
        <div className="space-y-3">
          {books.map((book) => {
            const members = bookMembers.filter(bm => bm.bookId === book.id);
            const isOwner = isBookOwner(book);
            const currentMember = currentUserMember(book.id);
            const canEdit = isOwner || currentMember?.role === "admin" || currentMember?.role === "editor";
            const canManageMembers = isOwner || currentMember?.role === "admin";

            return (
              <div key={book.id} className="rounded-2xl bg-white p-4 shadow-soft">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3 flex-1">
                    {editingBook?.id === book.id ? (
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="text-lg font-semibold text-slate-900 border-b-2 border-bottle-green focus:outline-none flex-1"
                        autoFocus
                      />
                    ) : (
                      <div className="text-lg font-semibold text-slate-900">{book.name}</div>
                    )}
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-600">
                      {book.type}
                    </span>
                    {activeBookId === book.id && (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-bottle-green text-white">
                        Active
                      </span>
                    )}
                  </div>
                  {canEdit && (
                    <div className="flex items-center gap-2">
                      {editingBook?.id === book.id ? (
                        <>
                          <button
                            onClick={handleRenameSave}
                            className="px-3 py-1 text-sm font-medium text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          >
                            Save
                          </button>
                          <button
                            onClick={handleRenameCancel}
                            className="px-3 py-1 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleRenameStart(book)}
                          className="px-3 py-1 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          Rename
                        </button>
                      )}
                      {isOwner && books.length > 1 && (
                        <button
                          onClick={() => handleDeleteBook(book.id)}
                          className="px-3 py-1 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          Delete
                        </button>
                      )}
                      <button
                        onClick={() => onActiveBookChange(book.id)}
                        className="px-3 py-1 text-sm font-medium text-bottle-green hover:bg-green-50 rounded-lg transition-colors"
                      >
                        Switch
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-xs text-slate-500">
                    Created {new Date(book.createdAt).toLocaleDateString()}
                  </div>
                  {canManageMembers && (
                    <button
                      onClick={() => setShowMembers(showMembers === book.id ? null : book.id)}
                      className="text-xs font-medium text-slate-600 hover:text-bottle-green transition-colors"
                    >
                      {showMembers === book.id ? "Hide" : "Manage"} Members
                    </button>
                  )}
                </div>

                {showMembers === book.id && (
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="text-sm font-semibold text-slate-800">Book Members</div>
                      {canManageMembers && (
                        <button
                          onClick={() => setInvitingMember(invitingMember === book.id ? null : book.id)}
                          className="px-3 py-1 text-xs font-semibold text-bottle-green hover:bg-green-50 rounded-lg transition-colors"
                        >
                          + Add Member
                        </button>
                      )}
                    </div>

                    {invitingMember === book.id && canManageMembers && (
                      <div className="mb-3 p-3 bg-slate-50 rounded-xl space-y-2">
                        <input
                          type="email"
                          placeholder="Email address"
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                          className="w-full rounded-lg border-0 px-3 py-2 text-sm"
                        />
                        <select
                          value={inviteRole}
                          onChange={(e) => setInviteRole(e.target.value as "editor" | "viewer")}
                          className="w-full rounded-lg border-0 px-3 py-2 text-sm"
                        >
                          <option value="editor">Can Edit</option>
                          <option value="viewer">View Only</option>
                        </select>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAddMember(book.id)}
                            className="px-3 py-1.5 text-sm font-medium text-white bg-bottle-green rounded-lg hover:bg-bottle-green-dark transition-colors"
                          >
                            Add
                          </button>
                          <button
                            onClick={() => {
                              setInvitingMember(null);
                              setInviteEmail("");
                            }}
                            className="px-3 py-1.5 text-sm font-medium text-slate-600 bg-slate-200 rounded-lg hover:bg-slate-300 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      {members.map((member) => {
                        const user = getUserForBook(member.userId);
                        if (!user) return null;
                        const isUserOwner = book.createdBy === user.id;
                        const isCurrentUser = user.id === activeUser.id;

                        return (
                          <div key={member.userId} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors">
                            <div className="flex items-center gap-3">
                              <InitialsAvatar name={user.name} size={32} />
                              <div>
                                <div className="text-sm font-semibold text-slate-900">{user.name}</div>
                                <div className="text-xs text-slate-500">{user.email}</div>
                              </div>
                            </div>
                            {canManageMembers && !isUserOwner && (
                              <div className="flex items-center gap-2">
                                <select
                                  value={member.role}
                                  onChange={(e) => handleUpdateMemberRole(book.id, member.userId, e.target.value as any)}
                                  className="text-xs rounded-lg px-2 py-1 border-0 bg-slate-100"
                                >
                                  <option value="owner">Owner</option>
                                  <option value="admin">Admin</option>
                                  <option value="editor">Editor</option>
                                  <option value="viewer">Viewer</option>
                                </select>
                                {!isCurrentUser && (
                                  <button
                                    onClick={() => handleRemoveMember(book.id, member.userId)}
                                    className="px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>
                            )}
                            {!canManageMembers && (
                              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-600">
                                {member.role}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

