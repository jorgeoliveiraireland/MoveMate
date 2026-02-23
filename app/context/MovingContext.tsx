'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type ItemSize = 'Small' | 'Medium' | 'Large' | 'Extra Large';

export interface Item {
  id: string;
  name: string;
  quantity: number;
  size: ItemSize;
  volumeCubicFt: number;
  fragile: boolean;
  needsDisassembly: boolean;
}

export interface Room {
  id: string;
  name: string;
  items: Item[];
}

export interface UserDetails {
  name: string;
  email: string;
  phone: string;
  fromAddress: string;
  toAddress: string;
  dateOfMove: string;
  otherNeeds: string;
  comments: string;
}

interface MovingContextType {
  rooms: Room[];
  userDetails: UserDetails;
  addRoom: (name: string) => string;
  updateRoomName: (id: string, name: string) => void;
  deleteRoom: (id: string) => void;
  addItemToRoom: (roomId: string, item: Omit<Item, 'id'>) => void;
  updateItemInRoom: (roomId: string, itemId: string, item: Partial<Item>) => void;
  deleteItemFromRoom: (roomId: string, itemId: string) => void;
  updateUserDetails: (details: Partial<UserDetails>) => void;
  hasSeenOnboarding: boolean;
  completeOnboarding: () => void;
}

const defaultUserDetails: UserDetails = {
  name: '',
  email: '',
  phone: '',
  fromAddress: '',
  toAddress: '',
  dateOfMove: '',
  otherNeeds: '',
  comments: '',
};

const MovingContext = createContext<MovingContextType | undefined>(undefined);

export const MovingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [userDetails, setUserDetails] = useState<UserDetails>(defaultUserDetails);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const storedRooms = localStorage.getItem('movemate_rooms');
    const storedUserDetails = localStorage.getItem('movemate_user');
    const storedOnboarding = localStorage.getItem('movemate_onboarding');

    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (storedRooms) setRooms(JSON.parse(storedRooms));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (storedUserDetails) setUserDetails(JSON.parse(storedUserDetails));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (storedOnboarding) setHasSeenOnboarding(JSON.parse(storedOnboarding));
    
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('movemate_rooms', JSON.stringify(rooms));
      localStorage.setItem('movemate_user', JSON.stringify(userDetails));
      localStorage.setItem('movemate_onboarding', JSON.stringify(hasSeenOnboarding));
    }
  }, [rooms, userDetails, hasSeenOnboarding, isLoaded]);

  const addRoom = (name: string) => {
    const newRoom: Room = { id: crypto.randomUUID(), name, items: [] };
    setRooms((prev) => [...prev, newRoom]);
    return newRoom.id;
  };

  const updateRoomName = (id: string, name: string) => {
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, name } : r)));
  };

  const deleteRoom = (id: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== id));
  };

  const addItemToRoom = (roomId: string, item: Omit<Item, 'id'>) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? { ...r, items: [...r.items, { ...item, id: crypto.randomUUID() }] }
          : r
      )
    );
  };

  const updateItemInRoom = (roomId: string, itemId: string, updatedItem: Partial<Item>) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              items: r.items.map((i) => (i.id === itemId ? { ...i, ...updatedItem } : i)),
            }
          : r
      )
    );
  };

  const deleteItemFromRoom = (roomId: string, itemId: string) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? { ...r, items: r.items.filter((i) => i.id !== itemId) }
          : r
      )
    );
  };

  const updateUserDetails = (details: Partial<UserDetails>) => {
    setUserDetails((prev) => ({ ...prev, ...details }));
  };

  const completeOnboarding = () => {
    setHasSeenOnboarding(true);
  };

  if (!isLoaded) return null; // Or a loading spinner

  return (
    <MovingContext.Provider
      value={{
        rooms,
        userDetails,
        addRoom,
        updateRoomName,
        deleteRoom,
        addItemToRoom,
        updateItemInRoom,
        deleteItemFromRoom,
        updateUserDetails,
        hasSeenOnboarding,
        completeOnboarding,
      }}
    >
      {children}
    </MovingContext.Provider>
  );
};

export const useMovingContext = () => {
  const context = useContext(MovingContext);
  if (context === undefined) {
    throw new Error('useMovingContext must be used within a MovingProvider');
  }
  return context;
};
