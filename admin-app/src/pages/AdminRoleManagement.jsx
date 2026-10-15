import React, { useState, useEffect, useCallback } from 'react';
import { UserCog, Plus, Shield, Trash2, CheckCircle2, AlertTriangle, Key } from 'lucide-react';
import { adminApi } from '../services/api';
import { DataTable } from '../components/common/DataTable';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { ALLOWED_ADMIN_ROLES } from '../../../shared/validation/schemas';

export const AdminRoleManagement = () => {
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Assign Role Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [targetEmail, setTargetEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState('admin');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState(null);

  const { user, adminRole } = useAdminAuth();
  const isSuperAdmin = adminRole === 'super_admin';

  const fetchRoles = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getRoles();
      setRoles(res.data || []);
    } catch (err) {
      console.error('[AdminRoleManagement] Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const handleAssignRole = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setModalError(null);

    try {
      await adminApi.assignRole({
        email: targetEmail.trim(),
        role: selectedRole,
      });
      setIsAssignModalOpen(false);
      setTargetEmail('');
      await fetchRoles();
    } catch (err) {
      setModalError(err.message || 'Failed to assign role.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevokeRole = async (targetUserId, targetEmail) => {
    if (!window.confirm(`Revoke administrative access for ${targetEmail}?`)) return;

    try {
      await adminApi.revokeRole(targetUserId);
      await fetchRoles();
    } catch (err) {
      alert(`Error revoking role: ${err.message}`);
    }
  };

  const columns = [
    {
      header: 'Administrator',
      accessor: 'profiles',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white truncate max-w-xs" title={row.profiles?.email}>
            {row.profiles?.email || 'Admin User'}
          </p>
          <p className="text-[11px] text-slate-500 font-mono">
            User ID: {row.user_id?.substring(0, 8)}...
          </p>
        </div>
      ),
    },
    {
      header: 'Assigned Role',
      accessor: 'role',
      render: (row) => (
        <Badge variant={row.role}>
          {row.role}
        </Badge>
      ),
    },
    {
      header: 'Status',
      accessor: 'is_active',
      render: (row) => (
        <Badge variant={row.is_active ? 'active' : 'suspended'}>
          {row.is_active ? 'Active' : 'Revoked'}
        </Badge>
      ),
    },
    {
      header: 'Granted At',
      accessor: 'granted_at',
      render: (row) => (
        <span className="font-mono text-xs text-slate-500">
          {new Date(row.granted_at).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (row) => {
        if (!isSuperAdmin) return null;
        if (row.user_id === user?.id) {
          return <span className="text-[11px] text-slate-400 italic">Self (Protected)</span>;
        }

        return (
          <button
            onClick={() => handleRevokeRole(row.user_id, row.profiles?.email)}
            disabled={!row.is_active}
            className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors disabled:opacity-40"
            title="Revoke Admin Privilege"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Administrator Roles & Access Control (RBAC)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage administrative privilege assignments across the NavAI platform.
          </p>
        </div>

        {isSuperAdmin && (
          <button
            onClick={() => setIsAssignModalOpen(true)}
            className="py-1.5 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Assign New Admin</span>
          </button>
        )}
      </div>

      {/* Role Permission Matrix Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm text-xs space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Key className="w-4 h-4 text-blue-500" />
          <span>Role Permission Hierarchy</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
            <Badge variant="super_admin" className="mb-2">super_admin</Badge>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              Full platform sovereignty, role assignment, system setting toggles, user suspensions.
            </p>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
            <Badge variant="admin" className="mb-2">admin</Badge>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              Routine management, user inspection, document review, and customer support.
            </p>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
            <Badge variant="support_admin" className="mb-2">support_admin</Badge>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              Support ticket resolution and user assistance workflows without suspension rights.
            </p>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
            <Badge variant="analyst" className="mb-2">analyst</Badge>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              Read-only aggregate analytics, report downloads, and AI model performance metrics.
            </p>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
            <Badge variant="billing_admin" className="mb-2">billing_admin</Badge>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              Credit ledger audits, plan reviews, and future payment gateway administration.
            </p>
          </div>
        </div>
      </div>

      {/* Admin Roster Table */}
      <DataTable
        columns={columns}
        data={roles}
        isLoading={isLoading}
        emptyTitle="No administrator records found"
        emptyDescription="Only provisioned administrative team members will appear in this ledger."
      />

      {/* Assign Admin Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="Provision Administrative Role"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssignRole} className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 text-xs">
              {modalError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Registered User Email
            </label>
            <input
              type="email"
              required
              value={targetEmail}
              onChange={(e) => setTargetEmail(e.target.value)}
              placeholder="team.member@navai.com"
              className="w-full p-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              The user must already have registered an account in Supabase Auth.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Select Role
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full p-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {ALLOWED_ADMIN_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAssignModalOpen(false)}
              className="py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !targetEmail.trim()}
              className="py-1.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold disabled:opacity-50"
            >
              {isSubmitting ? 'Assigning...' : 'Confirm Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
