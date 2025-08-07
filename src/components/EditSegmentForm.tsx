"use client";

import { useState, useEffect } from "react";

interface SegmentMetadata {
  id: string;
  name: string;
  description: string;
  scope: string;
}

interface Segment {
  itemId: string;
  itemType: string;
  metadata: SegmentMetadata;
  condition: any;
}

interface EditSegmentFormProps {
  segment: Segment;
  onSegmentUpdated: () => void;
  onClose: () => void;
}

export default function EditSegmentForm({ segment, onSegmentUpdated, onClose }: EditSegmentFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [scope, setScope] = useState("");
  const [condition, setCondition] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (segment) {
      setName(segment.metadata.name);
      setDescription(segment.metadata.description);
      setScope(segment.metadata.scope);
      setCondition(JSON.stringify(segment.condition, null, 2));
    }
  }, [segment]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    let parsedCondition;
    try {
      parsedCondition = JSON.parse(condition);
    } catch (e) {
      setError("Invalid JSON for condition.");
      setLoading(false);
      return;
    }

    const updatedSegment = {
      ...segment,
      metadata: {
        ...segment.metadata,
        name,
        description,
        scope,
      },
      condition: parsedCondition,
    };

    try {
      const response = await fetch(`http://localhost:8181/cxs/segments/${segment.itemId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Basic a2FyYWY6a2FyYWY=",
        },
        body: JSON.stringify(updatedSegment),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      onSegmentUpdated();
      onClose();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          required
        />
      </div>
      <div className="mb-4">
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          rows={3}
        />
      </div>
      <div className="mb-4">
        <label htmlFor="scope" className="block text-sm font-medium text-gray-700">Scope</label>
        <input
          type="text"
          id="scope"
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          required
        />
      </div>
      <div className="mb-4">
        <label htmlFor="condition" className="block text-sm font-medium text-gray-700">Condition (JSON)</label>
        <textarea
          id="condition"
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm font-mono"
          rows={8}
          required
        />
      </div>

      {error && <p className="text-red-500 text-sm mb-4 bg-red-100 p-2 rounded">{error}</p>}

      <div className="flex justify-end pt-4 border-t">
        <button type="button" onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded mr-2">
          Cancel
        </button>
        <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" disabled={loading}>
          {loading ? "Updating..." : "Update Segment"}
        </button>
      </div>
    </form>
  );
}
