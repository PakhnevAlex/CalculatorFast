#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[tauri::command]
fn get_exe_dir() -> String {
    std::env::current_exe()
        .expect("failed to get current exe path")
        .parent()
        .expect("failed to get parent directory")
        .to_str()
        .expect("failed to convert path to string")
        .to_string()
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![get_exe_dir])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}