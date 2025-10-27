"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL as string,
  process.env.SUPABASE_KEY as string
);

interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    const { data, error } = await supabase.from("tasks").select("*");
    if (!error && data) setTasks(data);
  };

  const addOrUpdateTask = async () => {
    if (!title.trim()) return;

    if (editingTask) {
      const { data, error } = await supabase
        .from("tasks")
        .update({ title, description })
        .eq("id", editingTask.id)
        .select();
      if (!error && data) {
        setTasks(tasks.map((t) => (t.id === editingTask.id ? data[0] : t)));
        setEditingTask(null);
      }
    } else {
      const { data, error } = await supabase
        .from("tasks")
        .insert({ title, description, completed: false })
        .select();
      if (!error && data) setTasks([...tasks, data[0]]);
    }

    setTitle("");
    setDescription("");
  };

  const deleteTask = async (id: string) => {
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (!error) setTasks(tasks.filter((task) => task.id !== id));
  };

  const toggleComplete = async (id: string, completed: boolean) => {
    const { data, error } = await supabase
      .from("tasks")
      .update({ completed: !completed })
      .eq("id", id)
      .select();
    if (!error && data) {
      setTasks(tasks.map((t) => (t.id === id ? data[0] : t)));
    }
  };

  const startEditing = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-300 to-yellow-200 p-4 overflow-auto">
      <div className="w-full max-w-xl mx-auto mt-10 bg-white shadow-2xl rounded-2xl p-4 sm:p-6 md:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-4 text-purple-800">
          Task Manager
        </h1>

        <div className="flex flex-col gap-2 mb-4">
          <input
            type="text"
            className="border-2 border-purple-300 p-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="Task title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="border-2 border-purple-300 p-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="Task description..."
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
          <button
            onClick={addOrUpdateTask}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl shadow-lg transition-transform transform hover:scale-105"
          >
            {editingTask ? "Update" : "Add"}
          </button>
        </div>

        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 custom-scrollbar">
          {tasks.map((task) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              layout
              className={`p-3 rounded-xl shadow-sm transition-all duration-300 space-y-1 ${
                task.completed
                  ? "bg-green-100 text-green-700 line-through"
                  : "bg-gray-100"
              }`}
            >
              <div
                className="cursor-pointer text-lg font-semibold"
                onClick={() => toggleComplete(task.id, task.completed)}
              >
                {task.title}
              </div>
              <p className="text-sm text-gray-600">{task.description}</p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => startEditing(task)}
                  className="text-blue-500 hover:text-blue-700 transition-transform transform hover:scale-110"
                >
                  ✎
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-red-500 hover:text-red-700 transition-transform transform hover:scale-110"
                >
                  ✕
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {tasks.length === 0 && (
          <p className="text-center text-purple-600 mt-10">
            No tasks yet. Start adding!
          </p>
        )}
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(128, 90, 213, 0.6);
          border-radius: 9999px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
      `}</style>
    </main>
  );
}
