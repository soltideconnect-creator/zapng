import React, { useState } from 'react';
import { Dumbbell, Calendar, Plus, Trash2, X } from 'lucide-react';

interface WorkoutEntry {
  id: number;
  type: string;
  duration: number;
  sets?: number;
  reps?: number;
  notes: string;
}

function App() {
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Omit<WorkoutEntry, 'id'>>({
    type: '力量训练',
    duration: 30,
    sets: 3,
    reps: 12,
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWorkouts([...workouts, { ...formData, id: Date.now() }]);
    setShowForm(false);
    setFormData({
      type: '力量训练',
      duration: 30,
      sets: 3,
      reps: 12,
      notes: ''
    });
  };

  const deleteWorkout = (id: number) => {
    setWorkouts(workouts.filter(workout => workout.id !== id));
  };

  const getWorkoutIcon = (type: string) => {
    switch (type) {
      case '力量训练':
        return 'bg-red-100 text-red-600';
      case '有氧运动':
        return 'bg-blue-100 text-blue-600';
      case '瑜伽':
        return 'bg-purple-100 text-purple-600';
      case '拉伸':
        return 'bg-green-100 text-green-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50">
      <header className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white p-6 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <Dumbbell className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold">每日健身记录</h1>
          </div>
          <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-lg">
            <Calendar className="w-5 h-5" />
            <span className="font-medium">{new Date().toLocaleDateString('zh-CN')}</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <button
          onClick={() => setShowForm(true)}
          className="mb-6 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">添加运动记录</span>
        </button>

        {showForm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl transform animate-slideIn">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">记录运动</h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">运动类型</label>
                  <select
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-200"
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                  >
                    <option>力量训练</option>
                    <option>有氧运动</option>
                    <option>瑜伽</option>
                    <option>拉伸</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">时长（分钟）</label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-200"
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: Number(e.target.value)})}
                  />
                </div>

                {formData.type === '力量训练' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">组数</label>
                      <input
                        type="number"
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-200"
                        value={formData.sets}
                        onChange={(e) => setFormData({...formData, sets: Number(e.target.value)})}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">每组重复</label>
                      <input
                        type="number"
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-200"
                        value={formData.reps}
                        onChange={(e) => setFormData({...formData, reps: Number(e.target.value)})}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">备注</label>
                  <textarea
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-200 min-h-[100px]"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="记录一下感受或者细节..."
                  />
                </div>

                <div className="flex gap-4 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-lg font-medium hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 transform hover:-translate-y-0.5"
                  >
                    保存记录
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-all duration-300"
                  >
                    取消
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {workouts.map((workout) => (
            <div 
              key={workout.id} 
              className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all duration-300"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-lg ${getWorkoutIcon(workout.type)}`}>
                    <Dumbbell className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">{workout.type}</h3>
                    <p className="text-gray-600 mt-1">时长: {workout.duration} 分钟</p>
                    {workout.type === '力量训练' && (
                      <p className="text-gray-600 mt-1">
                        {workout.sets} 组 × {workout.reps} 次
                      </p>
                    )}
                    {workout.notes && (
                      <p className="text-gray-600 mt-2 bg-gray-50 p-3 rounded-lg">
                        {workout.notes}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => deleteWorkout(workout.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
          
          {workouts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">还没有运动记录，开始添加吧！</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;