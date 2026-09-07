const PERSONAL_MEMORIES_KEY = 'cognicode_personal_memories';

export const getPersonalMemories = () => {
  try {
    const data = localStorage.getItem(PERSONAL_MEMORIES_KEY);

    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load personal memories:', error);
    return [];
  }
};


export const savePersonalMemories = (memories) => {
  try {
    localStorage.setItem(
      PERSONAL_MEMORIES_KEY,
      JSON.stringify(memories)
    );

    return true;
  } catch (error) {
    console.error('Failed to save personal memories:', error);
    return false;
  }
};


export const addPersonalMemory = (memory) => {
  const memories = getPersonalMemories();

  const newMemory = {
    id: `memory-${Date.now()}`,
    ...memory
  };

  const updatedMemories = [
    newMemory,
    ...memories
  ];

  savePersonalMemories(updatedMemories);

  return newMemory;
};


export const deletePersonalMemory = (id) => {
  const memories = getPersonalMemories();

  const updatedMemories = memories.filter(
    (memory) => memory.id !== id
  );

  savePersonalMemories(updatedMemories);

  return updatedMemories;
};