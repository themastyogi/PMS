// Firebase configuration
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBRZjymwpgbzZe6EpkYnruY5E53GqJcJ-k",
  authDomain: "personal-management-syst-c7bf6.firebaseapp.com",
  projectId: "personal-management-syst-c7bf6",
  storageBucket: "personal-management-syst-c7bf6.firebasestorage.app",
  messagingSenderId: "1018513990498",
  appId: "1:1018513990498:web:dcd4ce08f580c1ea62023b",
  measurementId: "G-8JV3878ZRS"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firestore
const db = firebase.firestore();

// Initialize Authentication
const auth = firebase.auth();

// Initialize Google Auth Provider
const googleProvider = new firebase.auth.GoogleAuthProvider();

// Cloud storage functions
const CloudStorage = {
  // User authentication
  async signUp(email, password) {
    try {
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  },

  async signIn(email, password) {
    try {
      const userCredential = await auth.signInWithEmailAndPassword(email, password);
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  },

  async signInWithGoogle() {
    try {
      const result = await auth.signInWithPopup(googleProvider);
      return result.user;
    } catch (error) {
      throw error;
    }
  },

  async signOut() {
    try {
      await auth.signOut();
    } catch (error) {
      throw error;
    }
  },

  async resetPassword(email) {
    try {
      await auth.sendPasswordResetEmail(email);
    } catch (error) {
      throw error;
    }
  },

  getCurrentUser() {
    return auth.currentUser;
  },

  getUserId() {
    const user = auth.currentUser;
    return user ? user.uid : null;
  },

  onAuthStateChanged(callback) {
    return auth.onAuthStateChanged(callback);
  },

  // Data operations
  async saveData(key, data) {
    try {
      const userId = this.getUserId();
      if (!userId) {
        throw new Error('User not authenticated');
      }
      
      const docRef = db.collection('users').doc(userId).collection(key).doc('data');
      await docRef.set({ data: data, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
    } catch (error) {
      console.error('Error saving data:', error);
      throw error;
    }
  },

  async getData(key) {
    try {
      const userId = this.getUserId();
      if (!userId) {
        throw new Error('User not authenticated');
      }
      
      const docRef = db.collection('users').doc(userId).collection(key).doc('data');
      const doc = await docRef.get();
      
      if (doc.exists) {
        return doc.data().data || [];
      }
      return [];
    } catch (error) {
      console.error('Error getting data:', error);
      throw error;
    }
  },

  async updateData(key, id, updates) {
    try {
      const userId = this.getUserId();
      if (!userId) {
        throw new Error('User not authenticated');
      }
      
      const data = await this.getData(key);
      const index = data.findIndex(item => item.id === id);
      
      if (index !== -1) {
        data[index] = { ...data[index], ...updates };
        await this.saveData(key, data);
      }
    } catch (error) {
      console.error('Error updating data:', error);
      throw error;
    }
  },

  async deleteData(key, id) {
    try {
      const userId = this.getUserId();
      if (!userId) {
        throw new Error('User not authenticated');
      }
      
      const data = await this.getData(key);
      const filteredData = data.filter(item => item.id !== id);
      await this.saveData(key, filteredData);
    } catch (error) {
      console.error('Error deleting data:', error);
      throw error;
    }
  },

  // Document operations
  async saveDocument(file) {
    try {
      const userId = this.getUserId();
      if (!userId) {
        throw new Error('User not authenticated');
      }
      
      const storageRef = firebase.storage().ref();
      const fileRef = storageRef.child(`users/${userId}/documents/${file.name}`);
      
      const snapshot = await fileRef.put(file);
      const downloadURL = await snapshot.ref.getDownloadURL();
      
      const documentData = {
        id: generateId(),
        name: file.name,
        url: downloadURL,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString()
      };
      
      const documents = await this.getData('documents');
      documents.push(documentData);
      await this.saveData('documents', documents);
      
      return documentData;
    } catch (error) {
      console.error('Error saving document:', error);
      throw error;
    }
  },

  async getDocuments() {
    return await this.getData('documents');
  },

  async deleteDocument(id) {
    try {
      const userId = this.getUserId();
      if (!userId) {
        throw new Error('User not authenticated');
      }
      
      const documents = await this.getData('documents');
      const document = documents.find(doc => doc.id === id);
      
      if (document) {
        // Delete from Storage
        const storageRef = firebase.storage().refFromURL(document.url);
        await storageRef.delete();
        
        // Delete from Firestore
        await this.deleteData('documents', id);
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  }
};

// Utility function for generating IDs
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Export for use in other files
window.CloudStorage = CloudStorage; 