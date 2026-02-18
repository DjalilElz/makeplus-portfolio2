import { useState, useEffect } from 'react';
import axios from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';
import DashboardLayout from '../components/DashboardLayout';

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, new, read, replied
  const [selectedContact, setSelectedContact] = useState(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.CONTACTS);
      console.log('Contacts response:', response.data);
      const contactsData = response.data.data || response.data || [];
      setContacts(Array.isArray(contactsData) ? contactsData : []);
    } catch (error) {
      console.error('Error fetching contacts:', error);
      alert('Error loading contacts: ' + (error.response?.data?.message || error.message));
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(API_ENDPOINTS.CONTACT_STATUS(id), { status });
      fetchContacts();
    } catch (error) {
      alert('Error updating status: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this contact submission?')) return;

    try {
      await axios.delete(API_ENDPOINTS.CONTACT_BY_ID(id));
      alert('Contact deleted successfully!');
      setSelectedContact(null);
      fetchContacts();
    } catch (error) {
      alert('Error deleting contact: ' + error.message);
    }
  };

  const filteredContacts = contacts.filter(contact => {
    if (filter === 'all') return true;
    return contact.status === filter;
  });

  if (loading) {
    return (
      <DashboardLayout>
        <div>Loading contacts...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div style={styles.container}>
        <h1 style={styles.title}>Contact Submissions</h1>

        <div style={styles.filters}>
          <button
            onClick={() => setFilter('all')}
            style={{...styles.filterButton, ...(filter === 'all' ? styles.filterActive : {})}}
          >
            All ({contacts.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            style={{...styles.filterButton, ...(filter === 'unread' ? styles.filterActive : {})}}
          >
            🔴 Unread ({contacts.filter(c => c.status === 'unread').length})
          </button>
          <button
            onClick={() => setFilter('read')}
            style={{...styles.filterButton, ...(filter === 'read' ? styles.filterActive : {})}}
          >
            📖 Read ({contacts.filter(c => c.status === 'read').length})
          </button>
          <button
            onClick={() => setFilter('responded')}
            style={{...styles.filterButton, ...(filter === 'responded' ? styles.filterActive : {})}}
          >
            ✅ Responded ({contacts.filter(c => c.status === 'responded').length})
          </button>
        </div>

        <div style={styles.layout}>
          <div style={styles.listPanel}>
            {filteredContacts.length === 0 ? (
              <div style={styles.emptyState}>
                No contacts found.
              </div>
            ) : (
              filteredContacts.map((contact) => (
                <div
                  key={contact._id}
                  onClick={() => setSelectedContact(contact)}
                  style={{
                    ...styles.contactItem,
                    ...(selectedContact?._id === contact._id ? styles.contactItemActive : {}),
                  }}
                >
                  <div style={styles.contactHeader}>
                    <span style={styles.contactName}>
                      {contact.firstName} {contact.lastName}
                    </span>
                    <span style={styles.contactStatus}>
                      {contact.status === 'unread' && '🔴'}
                      {contact.status === 'read' && '📖'}
                      {contact.status === 'responded' && '✅'}
                    </span>
                  </div>
                  <div style={styles.contactSubject}>{contact.subject}</div>
                  <div style={styles.contactEmail}>{contact.email}</div>
                  <div style={styles.contactDate}>
                    {new Date(contact.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={styles.detailPanel}>
            {selectedContact ? (
              <>
                <div style={styles.detailHeader}>
                  <h2 style={styles.detailTitle}>{selectedContact.subject}</h2>
                  <button
                    onClick={() => handleDelete(selectedContact._id)}
                    style={styles.deleteBtn}
                  >
                    🗑️ Delete
                  </button>
                </div>

                <div style={styles.detailInfo}>
                  <div style={styles.infoRow}>
                    <strong>Name:</strong> {selectedContact.firstName} {selectedContact.lastName}
                  </div>
                  <div style={styles.infoRow}>
                    <strong>Email:</strong> <a href={`mailto:${selectedContact.email}`}>{selectedContact.email}</a>
                  </div>
                  {selectedContact.phone && (
                    <div style={styles.infoRow}>
                      <strong>Phone:</strong> <a href={`tel:${selectedContact.phone}`}>{selectedContact.phone}</a>
                    </div>
                  )}
                  {selectedContact.companyName && (
                    <div style={styles.infoRow}>
                      <strong>Company:</strong> {selectedContact.companyName}
                    </div>
                  )}
                  <div style={styles.infoRow}>
                    <strong>Date:</strong> {new Date(selectedContact.createdAt).toLocaleString()}
                  </div>
                  <div style={styles.infoRow}>
                    <strong>Language:</strong> {selectedContact.language === 'fr' ? '🇫🇷 French' : '🇬🇧 English'}
                  </div>
                </div>

                <div style={styles.message}>
                  <strong style={styles.messageLabel}>Message:</strong>
                  <div style={styles.messageContent}>
                    {selectedContact.message}
                  </div>
                </div>

                <div style={styles.statusActions}>
                  <strong>Update Status:</strong>
                  <div style={styles.statusButtons}>
                    <button
                      onClick={() => updateStatus(selectedContact._id, 'read')}
                      style={styles.statusButton}
                      disabled={selectedContact.status === 'read'}
                    >
                      📖 Mark as Read
                    </button>
                    <button
                      onClick={() => updateStatus(selectedContact._id, 'responded')}
                      style={styles.statusButton}
                      disabled={selectedContact.status === 'responded'}
                    >
                      ✅ Mark as Responded
                    </button>
                    <button
                      onClick={() => updateStatus(selectedContact._id, 'unread')}
                      style={styles.statusButton}
                    >
                      🔄 Mark as Unread
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div style={styles.emptyDetail}>
                Select a contact to view details
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

const styles = {
  container: {
    width: '100%',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: 'white',
    marginBottom: '28px',
  },
  filters: {
    display: 'flex',
    gap: '12px',
    marginBottom: '28px',
    flexWrap: 'wrap',
  },
  filterButton: {
    padding: '12px 24px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.7)',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  filterActive: {
    background: 'linear-gradient(135deg, #872c7a, #b83db8)',
    color: 'white',
    borderColor: 'transparent',
    boxShadow: '0 4px 12px rgba(135, 44, 122, 0.3)',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '400px 1fr',
    gap: '24px',
    height: 'calc(100vh - 250px)',
  },
  listPanel: {
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '16px',
    padding: '20px',
    overflowY: 'auto',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
  },
  contactItem: {
    padding: '18px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    cursor: 'pointer',
    transition: 'background 0.2s',
    borderRadius: '8px',
  },
  contactItemActive: {
    background: 'rgba(135, 44, 122, 0.2)',
  },
  contactHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px',
  },
  contactName: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: 'white',
  },
  contactStatus: {
    fontSize: '18px',
  },
  contactSubject: {
    fontSize: '14px',
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: '4px',
    fontWeight: '500',
  },
  contactEmail: {
    fontSize: '13px',
    color: 'rgba(255, 255, 255, 0.5)',
    marginBottom: '4px',
  },
  contactDate: {
    fontSize: '12px',
    color: 'rgba(255, 255, 255, 0.4)',
  },
  detailPanel: {
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '16px',
    padding: '36px',
    overflowY: 'auto',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
  },
  detailHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '28px',
    paddingBottom: '20px',
    borderBottom: '2px solid rgba(255, 255, 255, 0.1)',
  },
  detailTitle: {
    fontSize: '26px',
    fontWeight: 'bold',
    color: 'white',
    margin: 0,
  },
  deleteBtn: {
    padding: '12px 24px',
    background: 'rgba(244, 67, 54, 0.8)',
    color: 'white',
    border: '1px solid rgba(244, 67, 54, 0.5)',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  detailInfo: {
    marginBottom: '24px',
  },
  infoRow: {
    fontSize: '15px',
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: '14px',
    lineHeight: '1.6',
  },
  message: {
    marginBottom: '24px',
  },
  messageLabel: {
    display: 'block',
    fontSize: '17px',
    color: 'white',
    marginBottom: '14px',
    fontWeight: '600',
  },
  messageContent: {
    padding: '20px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    fontSize: '15px',
    lineHeight: '1.8',
    color: 'rgba(255, 255, 255, 0.8)',
    whiteSpace: 'pre-wrap',
  },
  statusActions: {
    padding: '24px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
  },
  statusButtons: {
    display: 'flex',
    gap: '12px',
    marginTop: '12px',
  },
  statusButton: {
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #872c7a, #b83db8)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 4px 12px rgba(135, 44, 122, 0.3)',
  },
  emptyState: {
    padding: '60px 20px',
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: '15px',
  },
  emptyDetail: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: '17px',
  },
};
