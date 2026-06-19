import os
import sys

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

import pytest

pytest.main(["-v", __file__, "--cov=app", "--cov-report=html", "--cov-report=term"])
