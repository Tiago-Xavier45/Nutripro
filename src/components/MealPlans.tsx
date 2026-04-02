import { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Copy, Calendar, Clock, UtensilsCrossed, X, Save, AlertCircle, Check } from 'lucide-react';
import { MealPlan, Meal, Food, OBJECTIVES, RESTRICTIONS, MEAL_TIMES, DEFAULT_MEALS } from '../types';

const STORAGE_KEY = 'nutripro_mealplans';

const generateId = () => Math.random().toString(36).substring(2, 15);

const mockInitialPlans: MealPlan[] = [
  {
    id: generateId(),
    patientId: '1',
    patientName: 'Maria Silva',
    planName: 'Low Carb - Fase 1',
    calories: 1800,
    objective: 'Perda de peso',
    restrictions: ['Lactose'],
    status: 'ativo',
    createdAt: '20/03/2024',
    updatedAt: '28/03/2024',
    notes: 'Evitar alimentos processados. Aumentar consumo de vegetais.',
    meals: [
      { id: generateId(), name: 'Café da Manhã', time: '07:00', foods: [{ id: generateId(), name: '2 ovos mexidos', portion: '2 unidades', calories: 140 }, { id: generateId(), name: 'Abacate', portion: '1/2 unidade', calories: 160 }] },
      { id: generateId(), name: 'Almoço', time: '12:30', foods: [{ id: generateId(), name: 'Frango grelhado', portion: '150g', calories: 200 }, { id: generateId(), name: 'Salada verde', portion: 'à vontade', calories: 20 }] },
      { id: generateId(), name: 'Jantar', time: '19:30', foods: [{ id: generateId(), name: 'Peixe assado', portion: '200g', calories: 180 }] },
    ],
  },
  {
    id: generateId(),
    patientId: '2',
    patientName: 'João Santos',
    planName: 'Mediterrânea Equilibrada',
    calories: 2200,
    objective: 'Manutenção do peso',
    restrictions: [],
    status: 'ativo',
    createdAt: '15/03/2024',
    updatedAt: '27/03/2024',
    notes: 'Incluir azeite de oliva nas refeições principais.',
    meals: [
      { id: generateId(), name: 'Café da Manhã', time: '07:00', foods: [{ id: generateId(), name: 'Pão integral', portion: '2 fatias', calories: 130 }, { id: generateId(), name: 'Azeite', portion: '1 colher', calories: 90 }] },
      { id: generateId(), name: 'Almoço', time: '12:30', foods: [{ id: generateId(), name: 'Arroz integral', portion: '2 colheres', calories: 100 }, { id: generateId(), name: 'Feijão', portion: '1 concha', calories: 90 }] },
    ],
  },
];

const loadFromStorage = (): MealPlan[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return mockInitialPlans;
    }
  }
  return mockInitialPlans;
};

const saveToStorage = (plans: MealPlan[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
};

const initialFormState = {
  patientName: '',
  planName: '',
  calories: 2000,
  objective: 'Manutenção do peso',
  restrictions: [] as string[],
  status: 'ativo' as 'ativo' | 'inativo',
  notes: '',
  meals: [
    { id: generateId(), name: 'Café da Manhã', time: '07:00', foods: [] },
    { id: generateId(), name: 'Almoço', time: '12:30', foods: [] },
    { id: generateId(), name: 'Jantar', time: '19:00', foods: [] },
  ] as Meal[],
};

export function MealPlans() {
  const [plans, setPlans] = useState<MealPlan[]>(() => loadFromStorage());
  const [searchTerm, setSearchTerm] = useState('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MealPlan | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<MealPlan | null>(null);
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    saveToStorage(plans);
  }, [plans]);

  const filteredPlans = plans.filter((plan) =>
    plan.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    plan.planName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenCreate = () => {
    setEditingPlan(null);
    setFormData(initialFormState);
    setErrors({});
    setShowFormModal(true);
  };

  const handleOpenEdit = (plan: MealPlan, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPlan(plan);
    setFormData({
      patientName: plan.patientName,
      planName: plan.planName,
      calories: plan.calories,
      objective: plan.objective,
      restrictions: [...plan.restrictions],
      status: plan.status,
      notes: plan.notes,
      meals: plan.meals.map(m => ({
        ...m,
        foods: [...m.foods],
      })),
    });
    setErrors({});
    setShowFormModal(true);
  };

  const handleViewDetail = (plan: MealPlan) => {
    setSelectedPlan(plan);
    setShowDetailModal(true);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.patientName.trim()) newErrors.patientName = 'Nome do paciente é obrigatório';
    if (!formData.planName.trim()) newErrors.planName = 'Nome do plano é obrigatório';
    if (formData.calories < 500 || formData.calories > 5000) newErrors.calories = 'Calorias deve ser entre 500 e 5000';
    
    const hasFoods = formData.meals.some(m => m.foods.length > 0);
    if (!hasFoods) newErrors.meals = 'Adicione pelo menos um alimento a alguma refeição';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const now = new Date().toLocaleDateString('pt-BR');
    
    if (editingPlan) {
      const updatedPlan: MealPlan = {
        ...editingPlan,
        ...formData,
        updatedAt: now,
      };
      setPlans(plans.map(p => p.id === editingPlan.id ? updatedPlan : p));
    } else {
      const newPlan: MealPlan = {
        id: generateId(),
        patientId: generateId(),
        ...formData,
        createdAt: now,
        updatedAt: now,
      };
      setPlans([newPlan, ...plans]);
    }

    setShowFormModal(false);
  };

  const handleDuplicate = (plan: MealPlan, e: React.MouseEvent) => {
    e.stopPropagation();
    const now = new Date().toLocaleDateString('pt-BR');
    const newPlan: MealPlan = {
      ...plan,
      id: generateId(),
      patientId: generateId(),
      planName: `${plan.planName} (Cópia)`,
      status: 'ativo',
      createdAt: now,
      updatedAt: now,
      meals: plan.meals.map(m => ({ ...m, id: generateId(), foods: m.foods.map(f => ({ ...f, id: generateId() })) })),
    };
    setPlans([newPlan, ...plans]);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Tem certeza que deseja excluir este plano?')) {
      setPlans(plans.filter(p => p.id !== id));
    }
  };

  const handleAddMeal = () => {
    const newMeal: Meal = {
      id: generateId(),
      name: '',
      time: '12:00',
      foods: [],
    };
    setFormData({ ...formData, meals: [...formData.meals, newMeal] });
  };

  const handleRemoveMeal = (mealId: string) => {
    if (formData.meals.length <= 1) return;
    setFormData({
      ...formData,
      meals: formData.meals.filter(m => m.id !== mealId),
    });
  };

  const handleUpdateMeal = (mealId: string, field: keyof Meal, value: string) => {
    setFormData({
      ...formData,
      meals: formData.meals.map(m =>
        m.id === mealId ? { ...m, [field]: value } : m
      ),
    });
  };

  const handleAddFood = (mealId: string) => {
    const newFood: Food = {
      id: generateId(),
      name: '',
      portion: '',
      calories: 0,
    };
    setFormData({
      ...formData,
      meals: formData.meals.map(m =>
        m.id === mealId ? { ...m, foods: [...m.foods, newFood] } : m
      ),
    });
  };

  const handleUpdateFood = (mealId: string, foodId: string, field: keyof Food, value: string | number) => {
    setFormData({
      ...formData,
      meals: formData.meals.map(m =>
        m.id === mealId ? {
          ...m,
          foods: m.foods.map(f =>
            f.id === foodId ? { ...f, [field]: value } : f
          ),
        } : m
      ),
    });
  };

  const handleRemoveFood = (mealId: string, foodId: string) => {
    setFormData({
      ...formData,
      meals: formData.meals.map(m =>
        m.id === mealId ? {
          ...m,
          foods: m.foods.filter(f => f.id !== foodId),
        } : m
      ),
    });
  };

  const toggleRestriction = (restriction: string) => {
    setFormData({
      ...formData,
      restrictions: formData.restrictions.includes(restriction)
        ? formData.restrictions.filter(r => r !== restriction)
        : [...formData.restrictions, restriction],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Planos Alimentares</h1>
          <p className="text-gray-500">{plans.length} planos cadastrados</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Novo Plano
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por paciente ou nome do plano..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {filteredPlans.map((plan) => (
            <div
              key={plan.id}
              onClick={() => handleViewDetail(plan)}
              className="bg-gray-50 rounded-xl p-5 hover:bg-gray-100 transition-all cursor-pointer border border-transparent hover:border-emerald-200"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                    <UtensilsCrossed className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{plan.planName}</h3>
                    <p className="text-sm text-gray-500">{plan.patientName}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  plan.status === 'ativo' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
                }`}>
                  {plan.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900">{plan.calories}</p>
                  <p className="text-xs text-gray-500">kcal</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900">{plan.meals.length}</p>
                  <p className="text-xs text-gray-500">refeições</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-emerald-600">{plan.updatedAt}</p>
                  <p className="text-xs text-gray-500">atualizado</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => handleOpenEdit(plan, e)}
                  className="flex-1 px-3 py-2 text-sm bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-1"
                >
                  <Edit2 className="w-4 h-4" />
                  Editar
                </button>
                <button
                  onClick={(e) => handleDuplicate(plan, e)}
                  className="p-2 text-gray-500 hover:bg-gray-200 rounded-lg transition-colors"
                  title="Duplicar"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => handleDelete(plan.id, e)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Excluir"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredPlans.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <UtensilsCrossed className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>Nenhum plano alimentar encontrado</p>
            <button onClick={handleOpenCreate} className="mt-3 text-emerald-600 hover:underline">
              Criar primeiro plano
            </button>
          </div>
        )}
      </div>

      {showFormModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-full max-w-4xl max-h-[95vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-xl font-semibold">
                  {editingPlan ? 'Editar Plano Alimentar' : 'Novo Plano Alimentar'}
                </h2>
                <p className="text-gray-500 text-sm">
                  {editingPlan ? `Editando: ${editingPlan.planName}` : 'Preencha os dados do plano'}
                </p>
              </div>
              <button onClick={() => setShowFormModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome do Paciente *
                  </label>
                  <input
                    type="text"
                    value={formData.patientName}
                    onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${
                      errors.patientName ? 'border-red-500' : ''
                    }`}
                    placeholder="Ex: Maria Silva"
                  />
                  {errors.patientName && <p className="text-red-500 text-xs mt-1">{errors.patientName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome do Plano *
                  </label>
                  <input
                    type="text"
                    value={formData.planName}
                    onChange={(e) => setFormData({ ...formData, planName: e.target.value })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${
                      errors.planName ? 'border-red-500' : ''
                    }`}
                    placeholder="Ex: Low Carb - Fase 1"
                  />
                  {errors.planName && <p className="text-red-500 text-xs mt-1">{errors.planName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Calorias Diárias (kcal) *
                  </label>
                  <input
                    type="number"
                    value={formData.calories}
                    onChange={(e) => setFormData({ ...formData, calories: Number(e.target.value) })}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${
                      errors.calories ? 'border-red-500' : ''
                    }`}
                    min={500}
                    max={5000}
                  />
                  {errors.calories && <p className="text-red-500 text-xs mt-1">{errors.calories}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Objetivo
                  </label>
                  <select
                    value={formData.objective}
                    onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    {OBJECTIVES.map(obj => (
                      <option key={obj} value={obj}>{obj}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Restrições Alimentares
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {RESTRICTIONS.map(restriction => (
                      <button
                        key={restriction}
                        type="button"
                        onClick={() => toggleRestriction(restriction)}
                        className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                          formData.restrictions.includes(restriction)
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                            : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-300'
                        }`}
                      >
                        {restriction}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Observações
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                    rows={2}
                    placeholder="Observações ou instruções especiais..."
                  />
                </div>
              </div>

              {errors.meals && (
                <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                  <AlertCircle className="w-4 h-4" />
                  {errors.meals}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Refeições</h3>
                  <button
                    type="button"
                    onClick={handleAddMeal}
                    className="flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700"
                  >
                    <Plus className="w-4 h-4" />
                    Adicionar Refeição
                  </button>
                </div>

                <div className="space-y-4">
                  {formData.meals.map((meal) => (
                    <div key={meal.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="flex-1">
                          <select
                            value={meal.name}
                            onChange={(e) => handleUpdateMeal(meal.id, 'name', e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                          >
                            <option value="">Selecione a refeição</option>
                            {DEFAULT_MEALS.map(name => (
                              <option key={name} value={name}>{name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="w-24">
                          <select
                            value={meal.time}
                            onChange={(e) => handleUpdateMeal(meal.id, 'time', e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                          >
                            {MEAL_TIMES.map(time => (
                              <option key={time} value={time}>{time}</option>
                            ))}
                          </select>
                        </div>
                        {formData.meals.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMeal(meal.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="space-y-2">
                        {meal.foods.map((food) => (
                          <div key={food.id} className="flex items-center gap-2 bg-white p-2 rounded border">
                            <input
                              type="text"
                              value={food.name}
                              onChange={(e) => handleUpdateFood(meal.id, food.id, 'name', e.target.value)}
                              className="flex-1 px-2 py-1 border rounded focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                              placeholder="Alimento"
                            />
                            <input
                              type="text"
                              value={food.portion}
                              onChange={(e) => handleUpdateFood(meal.id, food.id, 'portion', e.target.value)}
                              className="w-28 px-2 py-1 border rounded focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                              placeholder="Porção"
                            />
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                value={food.calories}
                                onChange={(e) => handleUpdateFood(meal.id, food.id, 'calories', Number(e.target.value))}
                                className="w-20 px-2 py-1 border rounded focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                                placeholder="kcal"
                              />
                              <span className="text-xs text-gray-400">kcal</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveFood(meal.id, food.id)}
                              className="p-1 text-red-400 hover:text-red-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddFood(meal.id)}
                        className="mt-2 flex items-center gap-1 text-sm text-gray-500 hover:text-emerald-600"
                      >
                        <Plus className="w-4 h-4" />
                        Adicionar Alimento
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t sticky bottom-0 bg-white">
              <button
                onClick={() => setShowFormModal(false)}
                className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                {editingPlan ? 'Salvar Alterações' : 'Criar Plano'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDetailModal && selectedPlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white">
              <div>
                <h2 className="text-xl font-semibold">{selectedPlan.planName}</h2>
                <p className="text-gray-500">
                  {selectedPlan.patientName} • {selectedPlan.calories} kcal
                </p>
              </div>
              <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-center gap-4 mb-6 text-sm">
                <span className="flex items-center gap-1 text-gray-600">
                  <Check className="w-4 h-4 text-emerald-500" />
                  {selectedPlan.objective}
                </span>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                  {selectedPlan.meals.length} refeições
                </span>
                {selectedPlan.restrictions.length > 0 && (
                  <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs">
                    {selectedPlan.restrictions.join(', ')}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 mb-6 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Criado: {selectedPlan.createdAt}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  Atualizado: {selectedPlan.updatedAt}
                </span>
              </div>

              {selectedPlan.notes && (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">{selectedPlan.notes}</p>
                </div>
              )}

              <h3 className="font-semibold text-gray-900 mb-4">Refeições</h3>
              <div className="space-y-4">
                {selectedPlan.meals
                  .filter(m => m.foods.length > 0)
                  .map((meal) => (
                    <div key={meal.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">{meal.name || 'Refeição'}</h4>
                        <span className="text-sm text-gray-500 flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {meal.time}
                        </span>
                      </div>
                      <ul className="space-y-2">
                        {meal.foods.map((food) => (
                          <li key={food.id} className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              {food.name}
                              {food.portion && <span className="text-gray-400">({food.portion})</span>}
                            </span>
                            <span className="text-gray-500">{food.calories} kcal</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t sticky bottom-0 bg-white">
              <button
                onClick={() => setShowDetailModal(false)}
                className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                Fechar
              </button>
              <button
                onClick={(e) => {
                  setShowDetailModal(false);
                  handleOpenEdit(selectedPlan, e);
                }}
                className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
              >
                <Edit2 className="w-4 h-4" />
                Editar Plano
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
