import React, { useMemo, useState } from 'react';
import { User, DeptAccessRequest } from '../types';
import { CheckCircle, XCircle, Clock, AlertCircle, Trash2 } from 'lucide-react';

interface AccessRequestsPageProps {
  user: User;
  requests: DeptAccessRequest[];
  onApprove: (requestId: string, hodName: string) => void;
  onReject: (requestId: string, hodName: string, reason: string) => void;
  onDelete: (requestId: string) => void;
}

const AccessRequestsPage: React.FC<AccessRequestsPageProps> = ({
  user,
  requests,
  onApprove,
  onReject,
  onDelete,
}) => {
  const [rejectionReason, setRejectionReason] = useState<Record<string, string>>({});
  const isHOD = user.name.toLowerCase().includes('hod');
  const isAdmin = user.role === 'admin' || user.role === 'super_admin';

  const deptRequests = useMemo(() => {
    if (isAdmin) return requests;
    if (isHOD) {
      // HOD sees only requests for their department
      const hodDept = user.dept;
      return requests.filter(r => r.requestedDept === hodDept);
    }
    return [];
  }, [requests, user, isAdmin, isHOD]);

  const pendingRequests = deptRequests.filter(r => r.status === 'pending');
  const approvedRequests = deptRequests.filter(r => r.status === 'approved');
  const rejectedRequests = deptRequests.filter(r => r.status === 'rejected');

  const handleReject = (requestId: string) => {
    const reason = rejectionReason[requestId] || 'Request not approved at this time';
    onReject(requestId, user.name, reason);
    setRejectionReason(prev => {
      const updated = { ...prev };
      delete updated[requestId];
      return updated;
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-8 rounded-3xl shadow-lg">
        <h1 className="text-4xl font-black tracking-tighter mb-2">Faculty Department Access Requests</h1>
        <p className="text-blue-100 font-bold">Approve or reject faculty requests to access other department portals</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-orange-50 border-2 border-orange-300 rounded-2xl p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-black text-orange-600 uppercase tracking-wider mb-1">Pending</p>
              <p className="text-4xl font-black text-orange-900">{pendingRequests.length}</p>
            </div>
            <Clock className="text-orange-600" size={32} />
          </div>
        </div>

        <div className="bg-green-50 border-2 border-green-300 rounded-2xl p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Approved</p>
              <p className="text-4xl font-black text-green-900">{approvedRequests.length}</p>
            </div>
            <CheckCircle className="text-green-600" size={32} />
          </div>
        </div>

        <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-black text-red-600 uppercase tracking-wider mb-1">Rejected</p>
              <p className="text-4xl font-black text-red-900">{rejectedRequests.length}</p>
            </div>
            <XCircle className="text-red-600" size={32} />
          </div>
        </div>
      </div>

      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <div className="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden">
          <div className="bg-orange-100 border-b-2 border-orange-300 px-6 py-4">
            <h2 className="text-lg font-black text-orange-900 uppercase tracking-tighter">🔔 Pending Requests</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {pendingRequests.map(request => (
              <div key={request.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div>
                    <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-1">Faculty</p>
                    <p className="text-lg font-black text-gray-900">{request.facultyName}</p>
                    <p className="text-sm text-gray-600 font-bold">ID: {request.facultyId}</p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-1">Request Details</p>
                    <p className="text-lg font-bold text-gray-900">
                      {request.homeDept} → <span className="text-blue-600">{request.requestedDept}</span>
                    </p>
                    <p className="text-sm text-gray-600">Requested: {request.requestedAt}</p>
                  </div>
                </div>

                <div className="mb-4 bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm font-bold text-gray-700">Reason: {request.reason}</p>
                </div>

                <div className="flex flex-col md:flex-row gap-3 items-stretch">
                  <button
                    onClick={() => onApprove(request.id, user.name)}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-black py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={20} />
                    Approve Access
                  </button>

                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      placeholder="Rejection reason (optional)"
                      value={rejectionReason[request.id] || ''}
                      onChange={(e) => setRejectionReason(prev => ({ ...prev, [request.id]: e.target.value }))}
                      className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg font-bold text-sm focus:border-red-500 focus:outline-none"
                    />
                    <button
                      onClick={() => handleReject(request.id)}
                      className="bg-red-600 hover:bg-red-700 text-white font-black py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
                    >
                      <XCircle size={20} />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Approved Requests */}
      {approvedRequests.length > 0 && (
        <div className="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden">
          <div className="bg-green-100 border-b-2 border-green-300 px-6 py-4">
            <h2 className="text-lg font-black text-green-900 uppercase tracking-tighter">✅ Approved Requests</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {approvedRequests.map(request => (
              <div key={request.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-lg font-black text-gray-900">{request.facultyName}</p>
                    <p className="text-sm font-bold text-green-600">Approved by {request.respondedBy}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 font-bold">{request.homeDept} → {request.requestedDept}</p>
                    <p className="text-xs text-gray-500">Approved: {request.respondedAt}</p>
                  </div>
                </div>
                <button
                  onClick={() => onDelete(request.id)}
                  className="text-red-600 hover:text-red-800 font-bold text-sm flex items-center gap-2"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rejected Requests */}
      {rejectedRequests.length > 0 && (
        <div className="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden">
          <div className="bg-red-100 border-b-2 border-red-300 px-6 py-4">
            <h2 className="text-lg font-black text-red-900 uppercase tracking-tighter">❌ Rejected Requests</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {rejectedRequests.map(request => (
              <div key={request.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-lg font-black text-gray-900">{request.facultyName}</p>
                    <p className="text-sm font-bold text-red-600">Rejected by {request.respondedBy}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 font-bold">{request.homeDept} → {request.requestedDept}</p>
                    <p className="text-xs text-gray-500">Rejected: {request.respondedAt}</p>
                  </div>
                </div>
                {request.rejectionReason && (
                  <div className="bg-red-50 p-3 rounded-lg mb-3">
                    <p className="text-sm font-bold text-red-800">Reason: {request.rejectionReason}</p>
                  </div>
                )}
                <button
                  onClick={() => onDelete(request.id)}
                  className="text-red-600 hover:text-red-800 font-bold text-sm flex items-center gap-2"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Requests */}
      {deptRequests.length === 0 && (
        <div className="bg-blue-50 border-2 border-blue-300 rounded-3xl p-12 text-center">
          <AlertCircle className="w-16 h-16 text-blue-500 mx-auto mb-4" />
          <h3 className="text-lg font-black text-gray-800 mb-2">No Requests</h3>
          <p className="text-gray-600 font-bold">
            {isHOD
              ? `No access requests for ${user.dept} department yet.`
              : 'No access requests to display.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default AccessRequestsPage;
