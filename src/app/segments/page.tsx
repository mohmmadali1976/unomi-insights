"use client";

import { useState, useEffect, useCallback } from "react";
import Modal from "@/components/Modal";
import CreateSegmentForm from "@/components/CreateSegmentForm";
import EditSegmentForm from "@/components/EditSegmentForm";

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

export default function SegmentsPage() {
  const [segments, setSegments] = useState<Segment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSegment, setEditingSegment] = useState<Segment | null>(null);

  const fetchSegments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("http://localhost:8181/cxs/segments", {
        method: "GET",
        headers: {
          "Authorization": "Basic a2FyYWY6a2FyYWY=",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data && Array.isArray(data.list)) {
        setSegments(data.list);
      } else if (Array.isArray(data)) {
        setSegments(data);
      } else {
        console.warn("Unexpected response structure for segments:", data);
        setSegments([]);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSegments();
  }, [fetchSegments]);

  const handleSegmentCreated = () => {
    fetchSegments();
  };

  const handleSegmentUpdated = () => {
    fetchSegments();
  };

  const handleDeleteSegment = async (segmentId: string) => {
    if (window.confirm("Are you sure you want to delete this segment?")) {
      try {
        const response = await fetch(`http://localhost:8181/cxs/segments/${segmentId}`, {
          method: "DELETE",
          headers: {
            "Authorization": "Basic a2FyYWY6a2FyYWY=",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        fetchSegments();
      } catch (e: any) {
        setError(e.message);
        alert(`Failed to delete segment: ${e.message}`);
      }
    }
  };

  const openEditModal = (segment: Segment) => {
    setEditingSegment(segment);
    setIsEditModalOpen(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Manage Segments</h1>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Create Segment
        </button>
      </div>

      {loading && <p>Loading segments...</p>}
      {error && <p className="text-red-500">Error fetching segments: {error}</p>}

      {!loading && !error && (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Scope
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100"></th>
              </tr>
            </thead>
            <tbody>
              {segments.length > 0 ? (
                segments.map((segment) => (
                  <tr key={segment.itemId}>
                    <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                      <p className="text-gray-900 whitespace-no-wrap">{segment.metadata.name}</p>
                    </td>
                    <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                      <p className="text-gray-900 whitespace-no-wrap">{segment.metadata.description}</p>
                    </td>
                    <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                      <p className="text-gray-900 whitespace-no-wrap">{segment.metadata.scope}</p>
                    </td>
                    <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm text-right">
                      <button
                        onClick={() => openEditModal(segment)}
                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteSegment(segment.itemId)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-gray-500">No segments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create New Segment">
        <CreateSegmentForm
          onSegmentCreated={handleSegmentCreated}
          onClose={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      {editingSegment && (
        <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title={`Edit Segment: ${editingSegment.metadata.name}`}>
          <EditSegmentForm
            segment={editingSegment}
            onSegmentUpdated={handleSegmentUpdated}
            onClose={() => setIsEditModalOpen(false)}
          />
        </Modal>
      )}
    </div>
  );
}
