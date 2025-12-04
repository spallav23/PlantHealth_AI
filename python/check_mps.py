#!/usr/bin/env python3
"""Check if TensorFlow can use MPS (Metal Performance Shaders) on Apple Silicon"""

import platform
import sys

print("=" * 60)
print("TensorFlow MPS (Metal Performance Shaders) Check")
print("=" * 60)

# Check system
print(f"\n🖥️  System Information:")
print(f"   OS: {platform.system()} {platform.release()}")
print(f"   Architecture: {platform.machine()}")
print(f"   Python: {sys.version.split()[0]}")

if platform.system() == 'Darwin' and platform.machine() == 'arm64':
    print("  Apple Silicon detected")
else:
    print("    Not Apple Silicon - MPS not available")
    sys.exit(0)

# Check TensorFlow
print(f"\n📦 TensorFlow Check:")
try:
    import tensorflow as tf
    print(f"   Version: {tf.__version__}")
except Exception as e:
    if "libmetal_plugin" in str(e) or "_pywrap_tensorflow_internal" in str(e):
        print(f"   TensorFlow import failed due to tensorflow-metal compatibility issue")
        print(f"   Error: {str(e)[:100]}...")
        print(f"\nSolution:")
        print(f"   1. Uninstall tensorflow-metal: pip uninstall tensorflow-metal")
        print(f"   2. Reinstall compatible version: pip install tensorflow-metal==1.1.0")
        print(f"   3. Or try: pip install --upgrade tensorflow-metal")
        print(f"   4. Restart Python/your application")
        sys.exit(1)
    else:
        raise
    
    # List all devices
    print(f"\n🔍 Available Devices:")
    gpus = tf.config.list_physical_devices('GPU')
    cpus = tf.config.list_physical_devices('CPU')
    
    print(f"   GPUs: {len(gpus)}")
    for i, gpu in enumerate(gpus):
        print(f"      GPU {i}: {gpu.name}")
    
    print(f"   CPUs: {len(cpus)}")
    for i, cpu in enumerate(cpus):
        print(f"      CPU {i}: {cpu.name}")
    
    # Test GPU tensor creation
    print(f"\n🧪 Testing GPU Operations:")
    try:
        with tf.device('/GPU:0'):
            a = tf.constant([1.0, 2.0, 3.0])
            b = tf.constant([4.0, 5.0, 6.0])
            c = tf.add(a, b)
            result = c.numpy()
            print(f"   ✅ GPU tensor operations: SUCCESS")
            print(f"   ✅ Result: {result}")
            print(f"   ✅ MPS is working!")
    except Exception as e:
        print(f"   GPU tensor operations failed: {e}")
        print(f"    MPS may not be available")
        
        # Check if tensorflow-metal is needed
        print(f"\n💡 Solution:")
        print(f"   TensorFlow 2.20 may need tensorflow-metal plugin.")
        print(f"   Try installing: pip install tensorflow-metal")
        
    # Check for tensorflow-metal
    print(f"\n📚 Installed Packages:")
    try:
        import pkg_resources
        installed = [pkg.key for pkg in pkg_resources.working_set]
        if 'tensorflow-metal' in installed:
            print(f"   tensorflow-metal: Installed")
        else:
            print(f"    tensorflow-metal: Not installed")
            print(f"   Install with: pip install tensorflow-metal")
    except:
        pass
        
except ImportError:
    print("   TensorFlow not installed")
    print("   Install with: pip install tensorflow")

print("\n" + "=" * 60)

