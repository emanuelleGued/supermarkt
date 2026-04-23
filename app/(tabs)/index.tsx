import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SectionList, Modal, TextInput, Alert } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AntDesign, MaterialCommunityIcons } from '@expo/vector-icons';

interface Produto {
  id: string;
  nome: string;
  categoria: string;
  qtdIdeal: number;
  qtdComprar: number;
  comprado: boolean;
}

interface ScreenProps {
  produtos: Produto[];
  categorias: string[];
  setProdutos: React.Dispatch<React.SetStateAction<Produto[]>>;
  setCategorias: React.Dispatch<React.SetStateAction<string[]>>;
  atualizarQuantidade: (id: string, campo: 'qtdIdeal' | 'qtdComprar', delta: number) => void;
}

const Tab = createBottomTabNavigator();
const Cores = { 
  azulClaro: '#bde0fe', 
  azulBotao: '#2196F3' 
};

const DispensaScreen = ({ produtos, categorias, setProdutos, setCategorias, atualizarQuantidade }: ScreenProps) => {
  const [modalProduto, setModalProduto] = useState(false);
  const [modalCategoria, setModalCategoria] = useState(false);
  const [modalEditar, setModalEditar] = useState(false);
  
  const [novoNome, setNovoNome] = useState('');
  const [novaCat, setNovaCat] = useState('');
  const [catSelecionada, setCatSelecionada] = useState('');
  const [produtoSendoEditado, setProdutoSendoEditado] = useState<Produto | null>(null);

  const addCategoria = () => {
    if (!novaCat) return;
    setCategorias([...categorias, novaCat]);
    setNovaCat('');
    setModalCategoria(false);
  };

  const addProduto = () => {
    if (!novoNome || !catSelecionada) {
      Alert.alert("Erro", "Preencha o nome e selecione uma categoria");
      return;
    }
    const novo: Produto = {
      id: Math.random().toString(),
      nome: novoNome,
      categoria: catSelecionada,
      qtdIdeal: 0,
      qtdComprar: 0,
      comprado: false
    };
    setProdutos([...produtos, novo]);
    setNovoNome('');
    setModalProduto(false);
  };

  const salvarEdicao = () => {
    if (produtoSendoEditado && novoNome) {
      setProdutos(prev => prev.map(p => 
        p.id === produtoSendoEditado.id ? { ...p, nome: novoNome } : p
      ));
      setModalEditar(false);
      setNovoNome('');
      setProdutoSendoEditado(null);
    }
  };

  const abrirEditor = (item: Produto) => {
    setProdutoSendoEditado(item);
    setNovoNome(item.nome);
    setModalEditar(true);
  };

  const secoes = categorias.map(cat => ({
    title: cat,
    data: produtos.filter(p => p.categoria === cat)
  }));

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dispensa</Text>
        <TouchableOpacity onPress={() => setModalCategoria(true)}>
          <AntDesign name="plus" size={30} color={Cores.azulBotao} />
        </TouchableOpacity>
      </View>

      <SectionList
        sections={secoes}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionText}>{title}</Text>
            <TouchableOpacity 
              style={styles.btnHeader} 
              onPress={() => { setCatSelecionada(title); setModalProduto(true); }}
            >
              <AntDesign name="plus" size={20} color="white" />
            </TouchableOpacity>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <View style={styles.itemActions}>
              <TouchableOpacity onPress={() => abrirEditor(item)}>
                <MaterialCommunityIcons name="pencil-outline" size={24} color="black" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={{ marginLeft: 8 }} 
                onPress={() => setProdutos(produtos.filter(p => p.id !== item.id))}
              >
                <MaterialCommunityIcons name="trash-can-outline" size={24} color="black" />
              </TouchableOpacity>
            </View>
            <Text style={styles.itemName}>{item.nome}</Text>
            <View style={styles.counter}>
              <TouchableOpacity onPress={() => atualizarQuantidade(item.id, 'qtdIdeal', -1)} style={styles.btnCount}>
                <Text style={styles.btnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.countText}>{item.qtdIdeal}</Text>
              <TouchableOpacity onPress={() => atualizarQuantidade(item.id, 'qtdIdeal', 1)} style={styles.btnCount}>
                <Text style={styles.btnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={modalCategoria} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nova Categoria</Text>
            <TextInput style={styles.input} placeholder="Ex: Limpeza" value={novaCat} onChangeText={setNovaCat} />
            <TouchableOpacity style={styles.btnSalvar} onPress={addCategoria}>
              <Text style={{ color: 'white' }}>Adicionar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setModalCategoria(false)}>
              <Text style={{ marginTop: 10 }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={modalProduto} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Novo Item em {catSelecionada}</Text>
            <TextInput style={styles.input} placeholder="Nome do produto" value={novoNome} onChangeText={setNovoNome} />
            <TouchableOpacity style={styles.btnSalvar} onPress={addProduto}>
              <Text style={{ color: 'white' }}>Salvar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setModalProduto(false)}>
              <Text style={{ marginTop: 10 }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={modalEditar} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Editar Nome</Text>
            <TextInput style={styles.input} value={novoNome} onChangeText={setNovoNome} />
            <TouchableOpacity style={styles.btnSalvar} onPress={salvarEdicao}>
              <Text style={{ color: 'white' }}>Atualizar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setModalEditar(false); setNovoNome(''); }}>
              <Text style={{ marginTop: 10 }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const ListaScreen = ({ produtos, categorias, atualizarQuantidade }: any) => {
  const secoes = categorias.map((cat: string) => ({
    title: cat,
    data: produtos.filter((p: any) => p.categoria === cat)
  })).filter((s: any) => s.data.length > 0);

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Text style={styles.headerTitle}>Lista</Text></View>
      <SectionList
        sections={secoes}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}><Text style={styles.sectionText}>{title}</Text></View>
        )}
        renderItem={({ item }) => (
          <View style={[styles.itemRow, item.qtdComprar > 0 && { backgroundColor: '#e0f7fa' }]}>
            <View style={styles.idealBadge}><Text style={styles.idealText}>{item.qtdIdeal}</Text></View>
            <Text style={styles.itemName}>{item.nome}</Text>
            <View style={styles.counter}>
              <TouchableOpacity onPress={() => atualizarQuantidade(item.id, 'qtdComprar', -1)} style={styles.btnCount}><Text style={styles.btnText}>-</Text></TouchableOpacity>
              <Text style={styles.countText}>{item.qtdComprar}</Text>
              <TouchableOpacity onPress={() => atualizarQuantidade(item.id, 'qtdComprar', 1)} style={styles.btnCount}><Text style={styles.btnText}>+</Text></TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
};

const CompraScreen = ({ produtos, categorias, setProdutos }: any) => {
  const secoes = categorias.map((cat: string) => ({
    title: cat,
    data: produtos.filter((p: any) => p.categoria === cat && p.qtdComprar > 0)
  })).filter((s: any) => s.data.length > 0);

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Text style={styles.headerTitle}>Compra</Text></View>
      <SectionList
        sections={secoes}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}><Text style={styles.sectionText}>{title}</Text></View>
        )}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <TouchableOpacity onPress={() => setProdutos(produtos.map((p: any) => p.id === item.id ? { ...p, comprado: !p.comprado } : p))}>
              <MaterialCommunityIcons 
                name={item.comprado ? "checkbox-marked" : "checkbox-blank-outline"} 
                size={28} 
                color={Cores.azulBotao} 
              />
            </TouchableOpacity>
            <Text style={[styles.itemName, item.comprado && { textDecorationLine: 'line-through', color: 'gray' }]}>{item.nome}</Text>
          </View>
        )}
      />
    </View>
  );
};

export default function App() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categorias, setCategorias] = useState<string[]>([]);

  const atualizarQuantidade = (id: string, campo: 'qtdIdeal' | 'qtdComprar', delta: number) => {
    setProdutos(prev => prev.map(p => 
      p.id === id ? { ...p, [campo]: Math.max(0, p[campo] + delta) } : p
    ));
  };

  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: '#2196F3' }}>
      <Tab.Screen 
        name="Compra" 
        options={{ tabBarIcon: ({ color }) => <MaterialCommunityIcons name="check-all" size={24} color={color} /> }}
      >
        {() => <CompraScreen produtos={produtos} categorias={categorias} setProdutos={setProdutos} />}
      </Tab.Screen>
      <Tab.Screen 
        name="Lista" 
        options={{ tabBarIcon: ({ color }) => <MaterialCommunityIcons name="clipboard-text-outline" size={24} color={color} /> }}
      >
        {() => <ListaScreen produtos={produtos} categorias={categorias} atualizarQuantidade={atualizarQuantidade} />}
      </Tab.Screen>
      <Tab.Screen 
        name="Dispensa" 
        options={{ tabBarIcon: ({ color }) => <MaterialCommunityIcons name="format-list-bulleted" size={24} color={color} /> }}
      >
        {() => <DispensaScreen 
          produtos={produtos} 
          categorias={categorias} 
          setProdutos={setProdutos} 
          setCategorias={setCategorias} 
          atualizarQuantidade={atualizarQuantidade} 
        />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: 'white' 
  },
  header: { 
    paddingTop: 50, 
    paddingHorizontal: 20, 
    paddingBottom: 10, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  headerTitle: { 
    fontSize: 22, 
    fontWeight: '500' 
  },
  sectionHeader: { 
    backgroundColor: Cores.azulClaro, 
    padding: 10, 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  sectionText: { 
    fontSize: 18, 
    fontWeight: 'bold' 
  },
  btnHeader: { 
    position: 'absolute', 
    right: 10, 
    backgroundColor: Cores.azulBotao, 
    padding: 2, 
    borderRadius: 4 
  },
  itemRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 12, 
    paddingHorizontal: 15, 
    borderBottomWidth: 0.5, 
    borderBottomColor: '#eee' 
  },
  itemName: { 
    flex: 1, 
    fontSize: 18, 
    marginLeft: 15 
  },
  itemActions: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  counter: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  btnCount: { 
    backgroundColor: Cores.azulBotao, 
    width: 30, 
    height: 30, 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderRadius: 4 
  },
  btnText: { 
    color: 'white', 
    fontSize: 20, 
    fontWeight: 'bold' 
  },
  countText: { 
    marginHorizontal: 15, 
    fontSize: 18 
  },
  idealBadge: { 
    backgroundColor: Cores.azulBotao, 
    width: 28, 
    height: 28, 
    borderRadius: 14, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  idealText: { 
    color: 'white', 
    fontWeight: 'bold' 
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  modalContent: { 
    backgroundColor: 'white', 
    padding: 20, 
    borderRadius: 10, 
    width: '80%', 
    alignItems: 'center' 
  },
  modalTitle: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginBottom: 15 
  },
  input: { 
    borderWidth: 1, 
    borderColor: '#ccc', 
    width: '100%', 
    padding: 10, 
    borderRadius: 5, 
    marginBottom: 15 
  },
  btnSalvar: { 
    backgroundColor: Cores.azulBotao, 
    padding: 10, 
    borderRadius: 5, 
    width: '100%', 
    alignItems: 'center' 
  }
});
