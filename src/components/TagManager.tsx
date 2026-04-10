import React, { useState } from 'react';
import { Tag } from 'lucide-react';
import { db } from '../lib/database';

export function TagManager() {
  const [tagName, setTagName] = useState('');
  const [tagColor, setTagColor] = useState('#3B82F6');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagName) return;

    await db.addTag(tagName, tagColor);
    setTagName('');
    window.location.reload();
  };

  const tags = db.getTags();

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <Tag className="w-5 h-5" />
        Tag Management
      </h2>
      
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Tag name"
            value={tagName}
            onChange={(e) => setTagName(e.target.value)}
            className="flex-1 px-3 py-2 border rounded-lg"
            required
          />
          <input
            type="color"
            value={tagColor}
            onChange={(e) => setTagColor(e.target.value)}
            className="px-3 py-2 border rounded-lg h-10"
          />
          <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
            Add Tag
          </button>
        </div>
      </form>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {tags.map((tag) => (
          <div key={tag.id} className="flex items-center gap-2 p-3 bg-gray-50 rounded">
            <div 
              className="w-4 h-4 rounded-full" 
              style={{ backgroundColor: tag.color }}
            />
            <span className="font-medium">{tag.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
