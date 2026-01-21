import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Keyboard,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const App = () => {
  // State
  const [todos, setTodos] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [selected, setSelected] = useState<number[]>([]);

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  // Save data
  const saveData = async (data: string[]) => {
    try {
      await AsyncStorage.setItem('@todos', JSON.stringify(data));
    } catch (e) {
      console.log('Error saving');
    }
  };

  // Load data
  const loadData = async () => {
    try {
      const value = await AsyncStorage.getItem('@todos');
      if (value !== null) {
        setTodos(JSON.parse(value));
      }
    } catch (e) {
      console.log('Error loading');
    }
  };

  // Add todo
  const addTodo = () => {
    if (text.trim() === '') {
      Alert.alert('Peringatan', 'Todo tidak boleh kosong');
      return;
    }

    if (editingIndex !== null) {
      // Edit
      const newTodos = [...todos];
      newTodos[editingIndex] = text.trim();
      setTodos(newTodos);
      saveData(newTodos);
      setEditingIndex(null);
    } else {
      // Add
      const newTodos = [text.trim(), ...todos];
      setTodos(newTodos);
      saveData(newTodos);
    }
    
    setText('');
    Keyboard.dismiss();
  };

  // Delete todo
  const deleteTodo = (index: number) => {
    const newTodos = todos.filter((_, i) => i !== index);
    setTodos(newTodos);
    saveData(newTodos);
  };

  // Start edit
  const startEdit = (index: number) => {
    setEditingIndex(index);
    setText(todos[index]);
  };

  // Select/deselect
  const toggleSelect = (index: number) => {
    if (selected.includes(index)) {
      setSelected(selected.filter(i => i !== index));
    } else {
      setSelected([...selected, index]);
    }
  };

  // Delete selected
  const deleteSelected = () => {
    if (selected.length === 0) {
      Alert.alert('Info', 'Tidak ada todo yang dipilih');
      return;
    }

    const newTodos = todos.filter((_, i) => !selected.includes(i));
    setTodos(newTodos);
    saveData(newTodos);
    setSelected([]);
  };

  // Clear all
  const clearAll = () => {
    if (todos.length === 0) return;
    
    Alert.alert(
      'Hapus Semua',
      'Yakin hapus semua todo?',
      [
        { text: 'Batal' },
        {
          text: 'Hapus',
          onPress: () => {
            setTodos([]);
            saveData([]);
            setSelected([]);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Todo List</Text>
        <Text style={styles.count}>{todos.length} item</Text>
      </View>

      {/* Input */}
      <View style={styles.inputBox}>
        <TextInput
          style={styles.input}
          placeholder={editingIndex !== null ? "Edit todo..." : "Tambah todo..."}
          value={text}
          onChangeText={setText}
          onSubmitEditing={addTodo}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addTodo}>
          <Text style={styles.addBtnText}>
            {editingIndex !== null ? 'Simpan' : '+'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={todos}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={[
            styles.item,
            selected.includes(index) && styles.selectedItem
          ]}>
            {/* Select Button */}
            <TouchableOpacity
              style={styles.selectBtn}
              onPress={() => toggleSelect(index)}
            >
              <Text style={styles.selectText}>
                {selected.includes(index) ? '✓' : ''}
              </Text>
            </TouchableOpacity>

            {/* Todo Text */}
            <Text style={styles.itemText}>{item}</Text>

            {/* Action Buttons */}
            <View style={styles.itemActions}>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => startEdit(index)}
              >
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => deleteTodo(index)}
              >
                <Text style={styles.deleteText}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>📝 Tidak ada todo</Text>
          </View>
        }
        style={styles.list}
      />

      {/* Bottom Buttons */}
      <View style={styles.bottomBar}>
        {selected.length > 0 ? (
          <TouchableOpacity style={styles.deleteSelectedBtn} onPress={deleteSelected}>
            <Text style={styles.deleteSelectedText}>Hapus ({selected.length})</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.clearBtn} onPress={clearAll}>
            <Text style={styles.clearText}>Hapus Semua</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

// Simple Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
  },
  count: {
    fontSize: 14,
    color: '#E3F2FD',
    marginTop: 5,
  },
  inputBox: {
    flexDirection: 'row',
    margin: 15,
    backgroundColor: 'white',
    borderRadius: 8,
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    padding: 15,
    fontSize: 16,
  },
  addBtn: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  addBtnText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  list: {
    flex: 1,
    marginHorizontal: 15,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 8,
    borderRadius: 8,
  },
  selectedItem: {
    backgroundColor: '#E3F2FD',
  },
  selectBtn: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#2196F3',
    borderRadius: 12,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: 'bold',
  },
  itemText: {
    flex: 1,
    fontSize: 16,
  },
  itemActions: {
    flexDirection: 'row',
  },
  editBtn: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    marginRight: 8,
  },
  editText: {
    color: 'white',
    fontSize: 12,
  },
  deleteBtn: {
    backgroundColor: '#F44336',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
  },
  deleteText: {
    color: 'white',
    fontSize: 12,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#757575',
  },
  bottomBar: {
    padding: 15,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  deleteSelectedBtn: {
    backgroundColor: '#F44336',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteSelectedText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  clearBtn: {
    backgroundColor: '#757575',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default App;