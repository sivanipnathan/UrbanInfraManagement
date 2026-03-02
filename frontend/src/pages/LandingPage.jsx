import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { getAllUsers, createUser, updateUser, deleteUser,
         getAllAssets, getAssetsByDepartment, createAsset, updateAsset, patchAsset, deleteAsset } from '../services/api'

/* ─────────────────────────────────────────────────────────────
   Shared Navbar
───────────────────────────────────────────────────────────── */
function Navbar({ user, onLogout }) {
  return (
    <header style={s.navbar}>
      <div style={s.navLeft}>
        <span style={s.navIcon}>🏙️</span>
        <span style={s.navTitle}>Urban Infrastructure Management</span>
      </div>
      <div style={s.navRight}>
        <div style={s.userBadge}>
          <div style={s.avatar}>{user?.username?.[0]?.toUpperCase() ?? 'U'}</div>
          <div>
            <div style={s.navUsername}>{user?.username}</div>
            <div style={s.navRole}>{user?.role}</div>
          </div>
        </div>
        <button style={s.logoutBtn} onClick={onLogout}>Sign Out</button>
      </div>
    </header>
  )
}

/* ─────────────────────────────────────────────────────────────
   USER MANAGEMENT PANEL
───────────────────────────────────────────────────────────── */
const EMPTY_FORM = { username: '', password: '', department: '', role: 'officer' }

function UserManagementPanel() {
  const [users, setUsers]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [form, setForm]             = useState(EMPTY_FORM)
  const [editId, setEditId]         = useState(null)
  const [showModal, setShowModal]   = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [saving, setSaving]         = useState(false)
  const [deleting, setDeleting]     = useState(null)
  const [feedback, setFeedback]     = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const data = await getAllUsers()
      setUsers(data)
    } catch {
      setError('Failed to load users.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const flash = (msg) => {
    setFeedback(msg)
    setTimeout(() => setFeedback(''), 3000)
  }

  const openAdd = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowModal(true)
  }

  const openEdit = (u) => {
    setForm({ username: u.username, password: '', department: u.department, role: u.role })
    setEditId(u.id)
    setShowModal(true)
  }

  const closeModal = () => { setShowModal(false); setEditId(null) }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.username.trim()) return
    setSaving(true)
    try {
      if (editId === null) {
        await createUser(form)
        flash('User created successfully.')
      } else {
        await updateUser(editId, form)
        flash('User updated successfully.')
      }
      closeModal()
      load()
    } catch (err) {
      flash(err?.response?.data?.detail || 'Operation failed.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    setDeleting(id)
    try {
      await deleteUser(id)
      setDeleteConfirm(null)
      flash('User deleted.')
      load()
    } catch {
      flash('Delete failed.')
    } finally {
      setDeleting(null)
    }
  }

  const roleColor = { admin: '#6b46c1', officer: '#2b6cb0', engineer: '#276749' }

  return (
    <div style={s.viewRoot}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>User Management</h1>
          <p style={s.pageSubtitle}>Add, edit or remove system users</p>
        </div>
        <button style={s.primaryBtn} onClick={openAdd}>+ Add User</button>
      </div>

      {feedback && <div style={s.toast}>{feedback}</div>}
      {error    && <div style={{ ...s.toast, background: '#fff5f5', color: '#c53030', borderColor: '#feb2b2' }}>{error}</div>}

      <div style={s.card}>
        {loading ? (
          <p style={s.center}>Loading users…</p>
        ) : (
          <table style={s.table}>
            <thead>
              <tr>
                {['ID', 'Username', 'Department', 'Role', 'Actions'].map(h => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr><td colSpan={5} style={s.center}>No users found.</td></tr>
              )}
              {users.map(u => (
                <tr key={u.id} style={s.tr}>
                  <td style={s.td}>{u.id}</td>
                  <td style={s.td}><strong>{u.username}</strong></td>
                  <td style={s.td}>{u.department}</td>
                  <td style={s.td}>
                    <span style={{ ...s.rolePill, background: (roleColor[u.role] ?? '#718096') + '22', color: roleColor[u.role] ?? '#718096' }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ ...s.td, display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <button style={s.editBtn} onClick={() => openEdit(u)}>Edit</button>
                    <button style={s.deleteBtn} onClick={() => setDeleteConfirm(u)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <div style={s.overlay}>
          <div style={s.modal}>
            <h2 style={s.modalTitle}>{editId === null ? 'Add New User' : 'Edit User'}</h2>
            <form onSubmit={handleSave} style={s.modalForm}>
              <div style={s.formGroup}>
                <label style={s.label}>Username</label>
                <input style={s.input} value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                  placeholder="Username" required />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>{editId === null ? 'Password' : 'New Password (leave blank to keep)'}</label>
                <input style={s.input} type="password" value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder={editId === null ? 'Password' : 'Leave blank to keep current'}
                  required={editId === null} />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Department</label>
                <input style={s.input} value={form.department}
                  onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                  placeholder="Department" />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Role</label>
                <select style={s.input} value={form.role}
                  onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                  <option value="admin">admin</option>
                  <option value="officer">officer</option>
                  <option value="engineer">engineer</option>
                </select>
              </div>
              <div style={s.modalActions}>
                <button type="button" style={s.cancelBtn} onClick={closeModal} disabled={saving}>Cancel</button>
                <button type="submit" style={s.primaryBtn} disabled={saving}>
                  {saving ? 'Saving…' : editId === null ? 'Create User' : 'Update User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation ── */}
      {deleteConfirm && (
        <div style={s.overlay}>
          <div style={{ ...s.modal, maxWidth: '420px' }}>
            <h2 style={{ ...s.modalTitle, color: '#c53030' }}>Delete User</h2>
            <p style={{ color: '#4a5568', marginBottom: '1.5rem' }}>
              Are you sure you want to delete <strong>{deleteConfirm.username}</strong>? This cannot be undone.
            </p>
            <div style={s.modalActions}>
              <button style={s.cancelBtn} onClick={() => setDeleteConfirm(null)} disabled={!!deleting}>Cancel</button>
              <button style={{ ...s.deleteBtn, padding: '0.55rem 1.4rem', fontSize: '0.9rem' }}
                onClick={() => handleDelete(deleteConfirm.id)} disabled={!!deleting}>
                {deleting === deleteConfirm.id ? 'Deleting…' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   ASSET MANAGEMENT PANEL
───────────────────────────────────────────────────────────── */
const EMPTY_ASSET = {
  asset_name: '', asset_type: '', department: '', zone: '', ward: '',
  latitude: '', longitude: '', installation_date: '', expected_lifespan: '',
  condition: 'good', status: 'active', description: '',
}

function AssetManagementPanel({ department = null, engineerMode = false }) {
  const [assets, setAssets]           = useState([])
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState('')
  const [form, setForm]               = useState(EMPTY_ASSET)
  const [editId, setEditId]           = useState(null)
  const [showModal, setShowModal]     = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [saving, setSaving]           = useState(false)
  const [deleting, setDeleting]       = useState(null)
  const [feedback, setFeedback]       = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const data = department ? await getAssetsByDepartment(department) : await getAllAssets()
      setAssets(Array.isArray(data) ? data : [])
    } catch { setError('Failed to load assets.') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [department])

  const flash = (msg) => { setFeedback(msg); setTimeout(() => setFeedback(''), 3000) }

  const openAdd = () => { setForm(EMPTY_ASSET); setEditId(null); setShowModal(true) }
  const openEdit = (a) => {
    setForm({
      asset_name: a.asset_name, asset_type: a.asset_type, department: a.department,
      zone: a.zone ?? '', ward: a.ward ?? '',
      latitude: a.latitude ?? '', longitude: a.longitude ?? '',
      installation_date: a.installation_date ?? '', expected_lifespan: a.expected_lifespan ?? '',
      condition: a.condition, status: a.status, description: a.description ?? '',
    })
    setEditId(a.id); setShowModal(true)
  }
  const closeModal = () => { setShowModal(false); setEditId(null) }

  const buildPayload = () => ({
    asset_name: form.asset_name, asset_type: form.asset_type, department: form.department,
    zone: form.zone || null, ward: form.ward || null,
    latitude: form.latitude !== '' ? parseFloat(form.latitude) : null,
    longitude: form.longitude !== '' ? parseFloat(form.longitude) : null,
    installation_date: form.installation_date || null,
    expected_lifespan: form.expected_lifespan !== '' ? parseInt(form.expected_lifespan) : null,
    condition: form.condition, status: form.status,
    description: form.description || null,
  })

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.asset_name.trim() || !form.asset_type.trim() || !form.department.trim()) return
    setSaving(true)
    try {
      if (editId === null) { await createAsset(buildPayload()); flash('Asset created successfully.') }
      else if (engineerMode) { await patchAsset(editId, { status: form.status, description: form.description }); flash('Asset updated successfully.') }
      else { await updateAsset(editId, buildPayload()); flash('Asset updated successfully.') }
      closeModal(); load()
    } catch (err) {
      flash(err?.response?.data?.detail || 'Operation failed.')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    setDeleting(id)
    try { await deleteAsset(id); setDeleteConfirm(null); flash('Asset deleted.'); load() }
    catch { flash('Delete failed.') }
    finally { setDeleting(null) }
  }

  const conditionColor = { excellent: '#276749', good: '#2b6cb0', fair: '#b7791f', poor: '#c05621', critical: '#c53030' }
  const statusColor    = { active: '#276749', inactive: '#718096', under_maintenance: '#b7791f', decommissioned: '#c53030' }

  const Field = ({ label, children }) => (
    <div style={s.formGroup}><label style={s.label}>{label}</label>{children}</div>
  )

  return (
    <div style={s.viewRoot}>
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Asset Management</h1>
          <p style={s.pageSubtitle}>{engineerMode ? 'View assets and update status or description' : 'Add, edit or remove infrastructure assets'}</p>
        </div>
        {!engineerMode && <button style={s.primaryBtn} onClick={openAdd}>+ Add Asset</button>}
      </div>

      {feedback && <div style={s.toast}>{feedback}</div>}
      {error    && <div style={{ ...s.toast, background: '#fff5f5', color: '#c53030', borderColor: '#feb2b2' }}>{error}</div>}

      <div style={s.card}>
        {loading ? <p style={s.center}>Loading assets…</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table style={s.table}>
              <thead>
                <tr>
                  {['ID','Name','Type','Dept','Zone','Condition','Status','Actions'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {assets.length === 0 && <tr><td colSpan={8} style={s.center}>No assets found.</td></tr>}
                {assets.map(a => (
                  <tr key={a.id} style={s.tr}>
                    <td style={s.td}>{a.id}</td>
                    <td style={s.td}><strong>{a.asset_name}</strong></td>
                    <td style={s.td}>{a.asset_type}</td>
                    <td style={s.td}>{a.department}</td>
                    <td style={s.td}>{a.zone ?? '—'}</td>
                    <td style={s.td}>
                      <span style={{ ...s.rolePill, background: (conditionColor[a.condition] ?? '#718096') + '22', color: conditionColor[a.condition] ?? '#718096' }}>
                        {a.condition}
                      </span>
                    </td>
                    <td style={s.td}>
                      <span style={{ ...s.rolePill, background: (statusColor[a.status] ?? '#718096') + '22', color: statusColor[a.status] ?? '#718096' }}>
                        {a.status}
                      </span>
                    </td>
                    <td style={{ ...s.td, display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <button style={s.editBtn} onClick={() => openEdit(a)}>Edit</button>
                      {!engineerMode && <button style={s.deleteBtn} onClick={() => setDeleteConfirm(a)}>Delete</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <div style={s.overlay}>
          <div style={{ ...s.modal, maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={s.modalTitle}>{editId === null ? 'Add New Asset' : 'Edit Asset'}</h2>
            <form onSubmit={handleSave} style={s.modalForm}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Field label="Asset Name *">
                  <input style={{ ...s.input, ...(engineerMode ? s.inputDisabled : {}) }} value={form.asset_name} required
                    onChange={e => setForm(f => ({ ...f, asset_name: e.target.value }))} placeholder="e.g. Main Bridge" disabled={engineerMode} />
                </Field>
                <Field label="Asset Type *">
                  <input style={{ ...s.input, ...(engineerMode ? s.inputDisabled : {}) }} value={form.asset_type} required
                    onChange={e => setForm(f => ({ ...f, asset_type: e.target.value }))} placeholder="e.g. Bridge" disabled={engineerMode} />
                </Field>
                <Field label="Department *">
                  <input style={{ ...s.input, ...(engineerMode ? s.inputDisabled : {}) }} value={form.department} required
                    onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="e.g. Public Works" disabled={engineerMode} />
                </Field>
                <Field label="Zone">
                  <input style={{ ...s.input, ...(engineerMode ? s.inputDisabled : {}) }} value={form.zone}
                    onChange={e => setForm(f => ({ ...f, zone: e.target.value }))} placeholder="e.g. North" disabled={engineerMode} />
                </Field>
                <Field label="Ward">
                  <input style={{ ...s.input, ...(engineerMode ? s.inputDisabled : {}) }} value={form.ward}
                    onChange={e => setForm(f => ({ ...f, ward: e.target.value }))} placeholder="e.g. Ward 5" disabled={engineerMode} />
                </Field>
                <Field label="Installation Date">
                  <input style={{ ...s.input, ...(engineerMode ? s.inputDisabled : {}) }} type="date" value={form.installation_date}
                    onChange={e => setForm(f => ({ ...f, installation_date: e.target.value }))} disabled={engineerMode} />
                </Field>
                <Field label="Latitude">
                  <input style={{ ...s.input, ...(engineerMode ? s.inputDisabled : {}) }} type="number" step="any" value={form.latitude}
                    onChange={e => setForm(f => ({ ...f, latitude: e.target.value }))} placeholder="e.g. 12.9716" disabled={engineerMode} />
                </Field>
                <Field label="Longitude">
                  <input style={{ ...s.input, ...(engineerMode ? s.inputDisabled : {}) }} type="number" step="any" value={form.longitude}
                    onChange={e => setForm(f => ({ ...f, longitude: e.target.value }))} placeholder="e.g. 77.5946" disabled={engineerMode} />
                </Field>
                <Field label="Expected Lifespan (yrs)">
                  <input style={{ ...s.input, ...(engineerMode ? s.inputDisabled : {}) }} type="number" value={form.expected_lifespan}
                    onChange={e => setForm(f => ({ ...f, expected_lifespan: e.target.value }))} placeholder="e.g. 50" disabled={engineerMode} />
                </Field>
                <Field label="Condition">
                  <select style={{ ...s.input, ...(engineerMode ? s.inputDisabled : {}) }} value={form.condition}
                    onChange={e => setForm(f => ({ ...f, condition: e.target.value }))} disabled={engineerMode}>
                    {['excellent','good','fair','poor','critical'].map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </Field>
                <Field label="Status">
                  <select style={s.input} value={form.status}
                    onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                    {['active','inactive','under_maintenance','decommissioned'].map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Description">
                <textarea style={{ ...s.input, resize: 'vertical', minHeight: '72px' }} value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional description" />
              </Field>
              <div style={s.modalActions}>
                <button type="button" style={s.cancelBtn} onClick={closeModal} disabled={saving}>Cancel</button>
                <button type="submit" style={s.primaryBtn} disabled={saving}>
                  {saving ? 'Saving…' : editId === null ? 'Create Asset' : 'Update Asset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation ── */}
      {deleteConfirm && (
        <div style={s.overlay}>
          <div style={{ ...s.modal, maxWidth: '420px' }}>
            <h2 style={{ ...s.modalTitle, color: '#c53030' }}>Delete Asset</h2>
            <p style={{ color: '#4a5568', marginBottom: '1.5rem' }}>
              Are you sure you want to delete <strong>{deleteConfirm.asset_name}</strong>? This cannot be undone.
            </p>
            <div style={s.modalActions}>
              <button style={s.cancelBtn} onClick={() => setDeleteConfirm(null)} disabled={!!deleting}>Cancel</button>
              <button style={{ ...s.deleteBtn, padding: '0.55rem 1.4rem', fontSize: '0.9rem' }}
                onClick={() => handleDelete(deleteConfirm.id)} disabled={!!deleting}>
                {deleting === deleteConfirm.id ? 'Deleting…' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   ADMIN VIEW  –  tabbed: User Management | Asset Management
───────────────────────────────────────────────────────────── */
function AdminView() {
  const [tab, setTab] = useState('users')
  return (
    <div style={{ maxWidth: '980px', margin: '0 auto', width: '100%' }}>
      {/* Tab bar */}
      <div style={s.tabBar}>
        <button style={tab === 'users'  ? s.tabActive : s.tab} onClick={() => setTab('users')}>
          👥 User Management
        </button>
        <button style={tab === 'assets' ? s.tabActive : s.tab} onClick={() => setTab('assets')}>
          🏗️ Asset Management
        </button>
      </div>
      {tab === 'users'  && <UserManagementPanel />}
      {tab === 'assets' && <AssetManagementPanel />}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   OFFICER VIEW  –  assets scoped to officer's department
───────────────────────────────────────────────────────────── */
function OfficerView({ user }) {
  return (
    <div style={{ maxWidth: '980px', margin: '0 auto', width: '100%' }}>
      <div style={s.tabBar}>
        <button style={s.tabActive}>🏗️ Asset Management</button>
      </div>
      <AssetManagementPanel department={user?.department ?? null} />
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   ENGINEER VIEW  –  asset management (status & description only)
───────────────────────────────────────────────────────────── */
function EngineerView({ user }) {
  return (
    <div style={{ maxWidth: '980px', margin: '0 auto', width: '100%' }}>
      <div style={s.tabBar}>
        <button style={s.tabActive}>🏗️ Asset Management</button>
      </div>
      <AssetManagementPanel department={user?.department ?? null} engineerMode={true} />
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   Root component
───────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  const renderContent = () => {
    switch (user?.role) {
      case 'admin':    return <AdminView />
      case 'officer':  return <OfficerView user={user} />
      case 'engineer': return <EngineerView user={user} />
      default:         return <OfficerView user={user} />
    }
  }

  return (
    <div style={s.root}>
      <Navbar user={user} onLogout={handleLogout} />
      <main style={s.main}>
        {renderContent()}
      </main>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   Styles
───────────────────────────────────────────────────────────── */
const s = {
  root: { minHeight: '100vh', background: '#f0f4f8', display: 'flex', flexDirection: 'column' },
  main: { flex: 1, padding: '2rem', overflowY: 'auto' },

  /* Navbar */
  navbar: { height: '64px', background: 'linear-gradient(90deg,#1a365d 0%,#2b6cb0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem', boxShadow: '0 2px 8px rgba(0,0,0,.2)', flexShrink: 0 },
  navLeft: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  navIcon: { fontSize: '1.5rem' },
  navTitle: { color: '#fff', fontSize: '1.1rem', fontWeight: 700, letterSpacing: '0.02em' },
  navRight: { display: 'flex', alignItems: 'center', gap: '1.25rem' },
  userBadge: { display: 'flex', alignItems: 'center', gap: '0.6rem' },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,.25)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.95rem', border: '2px solid rgba(255,255,255,.5)', flexShrink: 0 },
  navUsername: { color: '#fff', fontWeight: 600, fontSize: '0.92rem', lineHeight: 1.2 },
  navRole: { color: 'rgba(255,255,255,0.7)', fontSize: '0.78rem', lineHeight: 1.2, textTransform: 'capitalize' },
  logoutBtn: { padding: '0.45rem 1.1rem', borderRadius: '7px', border: '1.5px solid rgba(255,255,255,.55)', background: 'transparent', color: '#fff', fontSize: '0.88rem', fontWeight: 500, cursor: 'pointer' },

  /* View shell */
  viewRoot: { maxWidth: '980px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  pageHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' },
  pageTitle: { fontSize: '1.5rem', fontWeight: 700, color: '#1a365d', margin: 0 },
  pageSubtitle: { color: '#718096', fontSize: '0.9rem', margin: '0.25rem 0 0' },

  /* Card */
  card: { background: '#fff', borderRadius: '14px', padding: '1.5rem 2rem', boxShadow: '0 2px 12px rgba(0,0,0,.07)' },

  /* Table */
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '0.65rem 0.85rem', fontSize: '0.8rem', fontWeight: 700, color: '#718096', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '2px solid #e2e8f0' },
  tr: { borderBottom: '1px solid #f7fafc' },
  td: { padding: '0.75rem 0.85rem', fontSize: '0.9rem', color: '#2d3748' },
  center: { textAlign: 'center', color: '#718096', padding: '2rem 0.85rem' },

  /* Buttons */
  primaryBtn: { padding: '0.55rem 1.4rem', borderRadius: '8px', border: 'none', background: '#2b6cb0', color: '#fff', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' },
  editBtn: { padding: '0.35rem 0.85rem', borderRadius: '6px', border: '1.5px solid #2b6cb0', background: 'transparent', color: '#2b6cb0', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' },
  deleteBtn: { padding: '0.35rem 0.85rem', borderRadius: '6px', border: '1.5px solid #e53e3e', background: 'transparent', color: '#e53e3e', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' },
  cancelBtn: { padding: '0.55rem 1.4rem', borderRadius: '8px', border: '1.5px solid #cbd5e0', background: 'transparent', color: '#4a5568', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' },

  /* Role pill */
  rolePill: { display: 'inline-block', padding: '0.2rem 0.7rem', borderRadius: '99px', fontSize: '0.78rem', fontWeight: 700, textTransform: 'capitalize' },

  /* Modal */
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modal: { background: '#fff', borderRadius: '16px', padding: '2rem', width: '100%', maxWidth: '500px', boxShadow: '0 8px 40px rgba(0,0,0,.2)' },
  modalTitle: { fontSize: '1.2rem', fontWeight: 700, color: '#1a365d', marginBottom: '1.5rem' },
  modalForm: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.35rem' },
  label: { fontSize: '0.83rem', fontWeight: 600, color: '#4a5568' },
  input: { padding: '0.55rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e0', fontSize: '0.9rem', outline: 'none', color: '#2d3748' },

  /* Big profile avatar */
  bigAvatar: { width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg,#1a365d,#2b6cb0)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.8rem', margin: '0 auto 1rem' },
  bigName: { fontSize: '1.5rem', fontWeight: 700, color: '#1a365d', marginBottom: '0.5rem' },

  /* Disabled input */
  inputDisabled: { background: '#f7fafc', color: '#a0aec0', cursor: 'not-allowed', borderColor: '#e2e8f0' },

  /* Profile info rows */
  infoRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0', borderBottom: '1px solid #f7fafc' },
  infoLabel: { color: '#718096', fontSize: '0.88rem', fontWeight: 500 },
  infoValue: { color: '#2d3748', fontSize: '0.92rem', fontWeight: 600 },

  /* Toast feedback */
  toast: { padding: '0.75rem 1.25rem', borderRadius: '8px', background: '#f0fff4', color: '#276749', border: '1px solid #9ae6b4', fontSize: '0.9rem', fontWeight: 500 },

  /* Tabs */
  tabBar: { display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', background: '#fff', padding: '0.35rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,.07)', width: 'fit-content' },
  tab: { padding: '0.5rem 1.35rem', borderRadius: '9px', border: 'none', background: 'transparent', color: '#718096', fontSize: '0.92rem', fontWeight: 600, cursor: 'pointer' },
  tabActive: { padding: '0.5rem 1.35rem', borderRadius: '9px', border: 'none', background: '#2b6cb0', color: '#fff', fontSize: '0.92rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 6px rgba(43,108,176,.35)' },
}
