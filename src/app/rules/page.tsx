"use client";

import { useState, useEffect, useCallback } from "react";
import Modal from "@/components/Modal";
import CreateRuleForm from "@/components/CreateRuleForm";
import EditRuleForm from "@/components/EditRuleForm";

interface RuleMetadata {
  id: string;
  name: string;
  description: string;
  scope: string;
}

interface Rule {
  itemId: string;
  itemType: string;
  metadata: RuleMetadata;
  condition: any;
  actions: any[];
}

export default function RulesPage() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<Rule | null>(null);

  const fetchRules = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("http://localhost:8181/cxs/rules", {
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
        setRules(data.list);
      } else if (Array.isArray(data)) {
        setRules(data);
      } else {
        console.warn("Unexpected response structure for rules:", data);
        setRules([]);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  const handleRuleCreated = () => {
    fetchRules();
  };

  const handleRuleUpdated = () => {
    fetchRules();
  };

  const handleDeleteRule = async (ruleId: string) => {
    if (window.confirm("Are you sure you want to delete this rule?")) {
      try {
        const response = await fetch(`http://localhost:8181/cxs/rules/${ruleId}`, {
          method: "DELETE",
          headers: {
            "Authorization": "Basic a2FyYWY6a2FyYWY=",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        fetchRules();
      } catch (e: any) {
        setError(e.message);
        alert(`Failed to delete rule: ${e.message}`);
      }
    }
  };

  const openEditModal = (rule: Rule) => {
    setEditingRule(rule);
    setIsEditModalOpen(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Manage Rules</h1>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Create Rule
        </button>
      </div>

      {loading && <p>Loading rules...</p>}
      {error && <p className="text-red-500">Error fetching rules: {error}</p>}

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
              {rules.length > 0 ? (
                rules.map((rule) => (
                  <tr key={rule.itemId}>
                    <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                      <p className="text-gray-900 whitespace-no-wrap">{rule.metadata.name}</p>
                    </td>
                    <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                      <p className="text-gray-900 whitespace-no-wrap">{rule.metadata.description}</p>
                    </td>
                    <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                      <p className="text-gray-900 whitespace-no-wrap">{rule.metadata.scope}</p>
                    </td>
                    <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm text-right">
                      <button
                        onClick={() => openEditModal(rule)}
                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteRule(rule.itemId)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-gray-500">No rules found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create New Rule">
        <CreateRuleForm
          onRuleCreated={handleRuleCreated}
          onClose={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      {editingRule && (
        <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title={`Edit Rule: ${editingRule.metadata.name}`}>
          <EditRuleForm
            rule={editingRule}
            onRuleUpdated={handleRuleUpdated}
            onClose={() => setIsEditModalOpen(false)}
          />
        </Modal>
      )}
    </div>
  );
}
